"""Anonymous device profiles and independently submitted reader feedback."""

import hashlib
import json
import re
from typing import Annotated, Literal
from uuid import UUID

from fastapi import APIRouter, Header, HTTPException, Response
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict, Field, StrictBool, StringConstraints, model_validator

from .scripture import BOOKS

Tradition = Literal["catholic", "protestant", "orthodox", "free-church", "anglican", "jewish", "other", "unaligned"]
Goal = Literal["study", "daily", "search", "comfort", "chat", "prayer", "perspectives", "whole-bible"]
PERSPECTIVES = {"catholic": "katholisch", "protestant": "evangelisch", "orthodox": "orthodox",
                "free-church": "freikirchlich", "anglican": "anglikanisch", "jewish": "jüdisch",
                "other": "weitere Tradition ohne nähere Angabe", "unaligned": "ohne feste Zugehörigkeit"}
GROUPS = set("all old new torah wisdom prophets gospels letters additional".split())
ADDITIONAL_BOOKS = set("tob jdt wis sir bar 1ma 2ma esg dag lje sus bel 1es man 3ma 4ma addest adddan".split())
INTERESTS = {"group:" + g for g in GROUPS} | {"book:" + b for b in BOOKS.keys() | ADDITIONAL_BOOKS}
ShortText = Annotated[str, StringConstraints(strip_whitespace=True, max_length=120)]


class ProfileFields(BaseModel):
    model_config = ConfigDict(extra="forbid")
    name: ShortText = ""
    source: ShortText = ""
    goals: list[Goal] = Field(default_factory=list, max_length=8)
    scriptureInterests: list[str] = Field(default_factory=list, max_length=128)
    calendar: Literal["western", "orthodox", "none"] = "western"
    textSize: Literal["small", "medium", "large"] = "medium"
    theme: Literal["classic"] = "classic"
    translation: Literal["luther1912", "menge", "elberfelder1905", "schlachter1951", "vulgata", "septuaginta"] = "luther1912"
    traditionsSyncEnabled: StrictBool = False
    traditions: list[Tradition] = Field(default_factory=list, max_length=8)

    @model_validator(mode="after")
    def check_choices(self):
        if set(self.scriptureInterests) - INTERESTS:
            raise ValueError("Unbekannte Schriftenauswahl.")
        if self.traditions and not self.traditionsSyncEnabled:
            raise ValueError("Die separate Einwilligung für Traditionen fehlt.")
        return self


class ProfileUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    consent: StrictBool
    expectedVersion: int = Field(ge=0, le=2**53-1)
    operationId: UUID
    changes: ProfileFields


class Feedback(BaseModel):
    model_config = ConfigDict(extra="forbid")
    id: UUID
    category: Literal["improvement", "book", "bug"]
    text: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=2000)]
    book: ShortText = ""
    language: ShortText = ""

    @model_validator(mode="after")
    def check_book_fields(self):
        if self.category != "book" and (self.book or self.language):
            raise ValueError("Buch und Sprache gehören zu einem Buchwunsch.")
        return self


def initialize(db):
    db.execute("""CREATE TABLE IF NOT EXISTS reader_profiles (
        capability_hash TEXT PRIMARY KEY, version INTEGER NOT NULL,
        operation_id TEXT, fields TEXT)""")
    db.execute("""CREATE TABLE IF NOT EXISTS reader_feedback (
        id TEXT PRIMARY KEY, category TEXT NOT NULL, content TEXT NOT NULL,
        book TEXT NOT NULL, language TEXT NOT NULL, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP)""")


def capability(header):
    match = re.fullmatch(r"Bearer ([a-f0-9]{64})", header or "", flags=re.ASCII)
    if not match:
        raise HTTPException(401, "Für dieses Profil fehlt die Geräteberechtigung.")
    return hashlib.sha256(match[1].encode("ascii")).hexdigest()


def profile_routes(storage):
    routes = APIRouter()
    bind = "%s" if storage.database_url else "?"
    auth = Annotated[str | None, Header(alias="Authorization")]

    def read_row(db, key):
        return db.execute(f"SELECT version, operation_id, fields FROM reader_profiles WHERE capability_hash={bind}",
                          (key,)).fetchone()

    @routes.get("/profile")
    def read_profile(authorization: auth = None):
        with storage.connect() as db:
            row = read_row(db, capability(authorization))
        if not row or row[2] is None:
            raise HTTPException(404, "Das Profil ist auf dem Server nicht vorhanden.")
        return {"version": row[0], "profile": json.loads(row[2])}

    @routes.patch("/profile")
    def update_profile(body: ProfileUpdate, authorization: auth = None):
        key = capability(authorization)
        if not body.consent:
            raise HTTPException(403, "Die Zustimmung zur Profilsynchronisierung fehlt.")
        op = str(body.operationId)
        with storage.connect() as db:
            # Establish the row and its write lock before inspecting the revision.
            # SQLite starts its write transaction here. PostgreSQL locks below.
            db.execute(f"""INSERT INTO reader_profiles (capability_hash,version,fields)
                VALUES ({bind},0,'{{}}') ON CONFLICT(capability_hash) DO NOTHING""", (key,))
            if storage.database_url:
                db.execute(f"SELECT 1 FROM reader_profiles WHERE capability_hash={bind} FOR UPDATE", (key,))
            version, last_op, fields = read_row(db, key)
            if fields is None:
                raise HTTPException(410, "Die Berechtigung dieses gelöschten Profils ist erloschen.")
            if last_op == op:
                return {"version": version, "profile": json.loads(fields)}
            if body.expectedVersion != version:
                return JSONResponse({"detail": "Das Profil wurde inzwischen geändert.", "version": version}, 409)
            values = json.loads(fields)
            values.update(body.changes.model_dump(exclude_unset=True))
            if not values.get("traditionsSyncEnabled"):
                values.pop("traditions", None)
            values = ProfileFields.model_validate(values).model_dump()
            if not values["traditionsSyncEnabled"]:
                values.pop("traditions")
            db.execute(f"""UPDATE reader_profiles SET version=version+1, operation_id={bind}, fields={bind}
                           WHERE capability_hash={bind}""", (op, json.dumps(values, ensure_ascii=False), key))
        return {"version": version + 1, "profile": values}

    @routes.delete("/profile", status_code=204)
    def delete_profile(authorization: auth = None):
        key = capability(authorization)
        with storage.connect() as db:
            # Retain only the irreversible key hash as a revocation marker.
            # Delayed requests and old backups cannot recreate a deleted profile.
            db.execute(f"""INSERT INTO reader_profiles(capability_hash,version,operation_id,fields)
                VALUES ({bind},0,NULL,NULL) ON CONFLICT(capability_hash)
                DO UPDATE SET version=0,operation_id=NULL,fields=NULL""", (key,))
        return Response(status_code=204)

    @routes.post("/feedback", status_code=201)
    def submit_feedback(body: Feedback):
        values = (str(body.id), body.category, body.text, body.book, body.language)
        with storage.connect() as db:
            written = db.execute(f"""INSERT INTO reader_feedback (id,category,content,book,language)
                VALUES ({','.join([bind]*5)}) ON CONFLICT(id) DO NOTHING""", values)
            if not written.rowcount:
                row = db.execute(f"SELECT category,content,book,language FROM reader_feedback WHERE id={bind}",
                                 (values[0],)).fetchone()
                if tuple(row) != values[1:]:
                    raise HTTPException(409, "Diese Rückmeldung wurde bereits anders eingereicht.")
        return {"received": True}

    return routes
