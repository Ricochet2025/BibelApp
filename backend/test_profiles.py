"""Profile isolation, withdrawal, retries and anonymous feedback on both backends."""

import hashlib
import os
import secrets
import tempfile
import unittest
import uuid
from concurrent.futures import ThreadPoolExecutor
from contextlib import ExitStack
from pathlib import Path
from unittest.mock import patch

import psycopg
from fastapi.testclient import TestClient

from .app import create_app
from .budget import Budget


class ProfileContract:
    def setUp(self):
        stack = ExitStack()
        self.addCleanup(stack.close)
        self.store = self.database(stack)
        with patch.dict(os.environ, {"OPENAI_API_KEY": ""}):
            self.api = stack.enter_context(TestClient(create_app(self.store)))
        self.alice, self.bob = (secrets.token_hex(32) for _ in range(2))

    def headers(self, key):
        return {"Authorization": f"Bearer {key}"}

    def write(self, key, version=0, op=None, consent=True, **changes):
        return self.api.patch("/profile", headers=self.headers(key), json={
            "consent": consent, "expectedVersion": version, "operationId": op or str(uuid.uuid4()),
            "changes": changes,
        })

    def test_isolation_validation_and_faith_erasure(self):
        self.assertEqual(self.api.get("/profile").status_code, 401)
        self.assertEqual(self.api.get("/profile", headers=self.headers("bad")).status_code, 401)
        self.assertEqual(self.write(self.alice, consent=False, name="Anna").status_code, 403)
        self.assertEqual(self.write(self.alice, traditions=["orthodox"]).status_code, 422)
        self.assertEqual(self.write(self.alice, arbitrary="secret").status_code, 422)
        self.assertEqual(self.write(self.alice, name="Anna", source="Websuche", traditions=["orthodox"],
            traditionsSyncEnabled=True, scriptureInterests=["book:tob", "group:all"]).status_code, 200)
        self.assertEqual(self.api.get("/profile", headers=self.headers(self.bob)).status_code, 404)
        self.assertEqual(self.api.delete("/profile", headers=self.headers(self.bob)).status_code, 204)
        reply = self.write(self.alice, 1, traditionsSyncEnabled=False).json()["profile"]
        self.assertEqual(reply["name"], "Anna")
        self.assertNotIn("traditions", reply)
        self.assertNotIn("orthodox", self.api.get("/profile", headers=self.headers(self.alice)).text)
        with self.store.connect() as db:
            records = db.execute("SELECT capability_hash,fields FROM reader_profiles WHERE fields IS NOT NULL").fetchall()
        self.assertEqual(len(records), 1)
        self.assertEqual(records[0][0], hashlib.sha256(self.alice.encode()).hexdigest())
        self.assertNotIn("orthodox", records[0][1])

    def test_calendar_preference_survives_older_clients(self):
        initial = self.write(self.alice, name="Anna")
        self.assertEqual(initial.json()["profile"]["calendar"], "western")
        self.assertEqual(self.write(self.alice, 1, calendar="invented").status_code, 422)
        for version, choice in enumerate(("orthodox", "none"), start=1):
            self.assertEqual(self.write(self.alice, version, calendar=choice).json()["profile"]["calendar"], choice)
        self.assertEqual(self.write(self.alice, 3, textSize="large").json()["profile"]["calendar"], "none")
        self.assertEqual(self.api.get("/profile", headers=self.headers(self.alice)).json()["profile"]["calendar"], "none")

    def test_optimistic_updates_replay_and_permanent_revoke(self):
        op = str(uuid.uuid4())
        first = self.write(self.alice, op=op, name="Anna")
        replay = self.write(self.alice, op=op, name="Anna")
        self.assertEqual(first.json(), replay.json())
        with ThreadPoolExecutor(2) as pool:
            writes = list(pool.map(lambda field: self.write(self.alice, 1, **field),
                                   [{"source": "Empfehlung"}, {"textSize": "large"}]))
        self.assertEqual(sorted(r.status_code for r in writes), [200, 409])
        i = next(i for i, r in enumerate(writes) if r.status_code == 409)
        conflict = writes[i].json()
        retry = self.write(self.alice, conflict["version"], **[{"source": "Empfehlung"}, {"textSize": "large"}][i])
        self.assertEqual(retry.json()["profile"]["source"], "Empfehlung")
        self.assertEqual(retry.json()["profile"]["textSize"], "large")
        for _ in range(2):
            self.assertEqual(self.api.delete("/profile", headers=self.headers(self.alice)).status_code, 204)
        self.assertEqual(self.write(self.alice, op=op, name="Anna").status_code, 410)
        self.assertEqual(self.api.get("/profile", headers=self.headers(self.alice)).status_code, 404)
        with self.store.connect() as db:
            self.assertEqual(db.execute("SELECT fields,operation_id FROM reader_profiles").fetchone(), (None, None))

    def test_feedback_is_unlinked_idempotent_and_validated(self):
        data = {"id": str(uuid.uuid4()), "category": "book", "text": "Buchwunsch", "book": "Tobit", "language": "Deutsch"}
        for _ in range(2):
            self.assertEqual(self.api.post("/feedback", json=data).status_code, 201)
        self.assertEqual(self.api.post("/feedback", json={**data, "text": "Anderer Text"}).status_code, 409)
        self.assertEqual(self.api.post("/feedback", json={**data, "name": "Anna"}).status_code, 422)
        self.assertEqual(self.api.post("/feedback", json={**data, "category": "bug"}).status_code, 422)
        self.assertEqual(self.api.get("/feedback").status_code, 405)
        with self.store.connect() as db:
            self.assertEqual(db.execute("SELECT count(*) FROM reader_profiles").fetchone(), (0,))
            self.assertEqual(db.execute("SELECT category,content,book,language FROM reader_feedback").fetchall(),
                             [("book", "Buchwunsch", "Tobit", "Deutsch")])


class SQLiteProfile(ProfileContract, unittest.TestCase):
    def database(self, stack):
        tmp = stack.enter_context(tempfile.TemporaryDirectory())
        return Budget(None, Path(tmp) / "profile.sqlite", 0)


@unittest.skipUnless(os.getenv("BIBLE_TEST_POSTGRES"), "kein PostgreSQL-Testserver konfiguriert")
class PostgreSQLProfile(ProfileContract, unittest.TestCase):
    def database(self, stack):
        dsn = os.environ["BIBLE_TEST_POSTGRES"]
        db = stack.enter_context(psycopg.connect(dsn, autocommit=True))
        namespace = "profil_test_" + uuid.uuid4().hex
        schema = psycopg.sql.Identifier(namespace)
        db.execute(psycopg.sql.SQL("CREATE SCHEMA {}").format(schema))
        stack.callback(db.execute, psycopg.sql.SQL("DROP SCHEMA {} CASCADE").format(schema))
        return Budget(psycopg.conninfo.make_conninfo(dsn, options=f"-c search_path={namespace}"), "", 0)
