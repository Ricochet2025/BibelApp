import asyncio
import base64
import json
import logging
import os
import sqlite3
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Annotated, Literal

import psycopg
from fastapi import FastAPI, HTTPException, Request
from fastapi.concurrency import run_in_threadpool
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from openai import APIError, APIStatusError, APITimeoutError, AsyncOpenAI
from pydantic import BaseModel, ConfigDict, Field, StrictBool, StringConstraints

from .budget import Budget
from .commentary import STUDIES, SourceCredit, select_studies, study_query, topic_references
from .glossary import match_terms, model_glossary
from .people import match_people, model_people, person_witnesses
from .profiles import PERSPECTIVES, Tradition, initialize as initialize_profiles, profile_routes
from .editions import BOOK_NAMES, TITLES, Edition
from .scripture import chat_reference, Citation, find_witnesses, folded

HERE = Path(__file__).resolve().parent
RULES = (HERE / "AGENTS.md").read_text(encoding="utf-8")
TIMEOUT = 30
MAX_BODY = 48 * 1024
NO_EVIDENCE = "In den gefundenen Stellen deiner Bibelausgabe fehlt ein sicherer Beleg. Magst du die Frage genauer stellen?"
OFF_TOPIC = "Hier kannst du Fragen zur Bibel stellen oder nach einem biblischen Impuls für deinen Alltag suchen."


class Turn(BaseModel):
    model_config = ConfigDict(extra="forbid")
    role: Literal["user", "assistant"]
    text: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=1600)]


class ChatQuestion(BaseModel):
    model_config = ConfigDict(extra="forbid")
    question: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=1200)]
    consent: StrictBool = False
    edition: Edition = "luther"
    speak: StrictBool = False
    includeCommentary: StrictBool = False
    history: list[Turn] = Field(default_factory=list, max_length=6)
    perspectiveConsent: StrictBool = False
    perspectives: list[Tradition] = Field(default_factory=list, max_length=8)


Tone = Literal["warm", "calm", "bright", "reflective"]
VOICE_DIRECTION = {
    "warm": "Warm und behutsam. Leicht gedämpft, mit Raum zwischen den Gedanken.",
    "calm": "Ruhig, klar und zugewandt. Natürliches Tempo mit kurzen Pausen.",
    "bright": "Freundlich und lebendig, leicht fließender Rhythmus und sanfte Akzente.",
    "reflective": "Nachdenklich und getragen. Langsamer Rhythmus, dezente Betonung.",
}


class ModelAnswer(BaseModel):
    kind: Literal["answer", "conversation", "no_evidence", "off_topic"]
    answer: str
    witness_numbers: list[int] = Field(description="Für answer ein bis drei Werte aus witnesses[].number im aktuellen Kontext. Für alle anderen Arten eine leere Liste.")
    commentary_ids: list[str]
    tone: Tone


class ChatAnswer(BaseModel):
    answer: str
    citations: list[Citation] = Field(default_factory=list)
    tone: Tone = "calm"
    audio: str | None = None
    voiceNotice: str | None = None
    commentarySources: list[SourceCredit] = Field(default_factory=list)


class LimitBody:
    """Bound even chunked requests before FastAPI decodes their JSON body."""

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http" or scope["method"] not in ("POST", "PATCH"):
            return await self.app(scope, receive, send)
        seen = 0

        async def limited_receive():
            nonlocal seen
            message = await receive()
            seen += len(message.get("body", b""))
            if seen > MAX_BODY:
                raise HTTPException(413, "Die Anfrage ist zu groß.")
            return message

        await self.app(scope, limited_receive, send)


def verified_answer(reply, witnesses, studies):
    if reply.kind == "off_topic":
        return ChatAnswer(answer=OFF_TOPIC)
    if reply.kind == "no_evidence":
        return ChatAnswer(answer=NO_EVIDENCE)
    numbers = list(dict.fromkeys(reply.witness_numbers))
    answer = reply.answer.strip()
    if reply.kind == "conversation":
        if not answer or len(answer) > 1600 or numbers or reply.commentary_ids:
            raise HTTPException(502, "Die Gesprächsantwort war unvollständig.")
        return ChatAnswer(answer=answer, tone=reply.tone)
    if not answer or len(answer) > 1600:
        raise HTTPException(502, "Die Antwort war unvollständig.")
    if not 1 <= len(numbers) <= 3 or any(i < 1 or i > len(witnesses) for i in numbers):
        # Never pass an unsupported interpretation to the reader or the speech endpoint.
        return ChatAnswer(answer="Für diese Auslegung habe ich keinen sicheren Beleg. Welchen Vers oder Gedanken möchtest du genauer anschauen?")
    offered = {study.credit.id: study.credit for study in studies}
    ids = list(dict.fromkeys(reply.commentary_ids))
    if any(source_id not in offered for source_id in ids):
        raise HTTPException(502, "Die Antwort enthält eine unbestätigte Studienquelle.")
    return ChatAnswer(answer=answer, tone=reply.tone, citations=[witnesses[i - 1] for i in numbers],
                      commentarySources=[offered[source_id] for source_id in ids])


async def ask_model(client, model, body, witnesses, studies, terms, people):
    numbered = [{
        "number": index,
        "reference": f"{BOOK_NAMES[w.bookId]} {w.chapter},{w.verse}",
        "text": w.text,
    } for index, w in enumerate(witnesses, 1)]
    context = {
        "question": body.question, "history": [turn.model_dump() for turn in body.history],
        "translation": TITLES[body.edition]["title"], "witnesses": numbered,
    }
    if terms:
        context["glossary"] = model_glossary(terms, witnesses if body.edition == "luther" else [])
    if people:
        context["people"] = model_people(people)
    if studies:
        context["commentary"] = [study.model_context() for study in studies]
    if body.perspectiveConsent and body.perspectives:
        context["requested_perspectives"] = [PERSPECTIVES[p] for p in dict.fromkeys(body.perspectives)]
    content = json.dumps(context, ensure_ascii=False)
    try:
        # Keep a wall-clock deadline in addition to the SDK's network timeouts.
        async with asyncio.timeout(TIMEOUT):
            response = await client.responses.parse(
                model=model, instructions=RULES, input=content, store=False,
                max_output_tokens=700, text_format=ModelAnswer,
            )
    except (TimeoutError, APITimeoutError):
        raise HTTPException(504, "Die Antwort hat zu lange gedauert.") from None
    except APIStatusError as error:
        if error.code == "insufficient_quota":
            raise HTTPException(503, "Die Begleitung ist gerade nicht verfügbar. Versuche es später erneut.") from None
        if error.status_code in (401, 403, 404):
            raise HTTPException(503, "Die Begleitung ist gerade nicht verfügbar. Versuche es später erneut.") from None
        if error.status_code == 429:
            raise HTTPException(503, "OpenAI ist gerade ausgelastet. Bitte versuche es später erneut.") from None
        raise HTTPException(502, "Der Bibelchat konnte gerade keine Antwort abrufen.") from None
    except (APIError, ValueError):
        raise HTTPException(502, "Der Bibelchat konnte gerade keine Antwort abrufen.") from None

    if response.status != "completed" or response.output_parsed is None:
        raise HTTPException(502, "Es liegt keine vollständige, belegte Antwort vor.")
    return verified_answer(response.output_parsed, witnesses, studies)


def create_app(budget=None, client_factory=None):
    if budget is None:
        budget = Budget(os.getenv("DATABASE_URL"), HERE / ".state/chat.sqlite",
                        int(os.getenv("BIBLE_CHAT_LIMIT", "10")))

    @asynccontextmanager
    async def lifespan(app):
        await run_in_threadpool(budget.initialize)
        def prepare_profiles():
            with budget.connect() as db:
                if budget.database_url:
                    db.execute("SELECT pg_advisory_xact_lock(hashtext('bibelapp.profiles'))")
                initialize_profiles(db)
        await run_in_threadpool(prepare_profiles)
        for logger in ("openai", "httpx2", "httpcore2"):
            logging.getLogger(logger).setLevel(logging.CRITICAL)
        key = os.getenv("OPENAI_API_KEY")
        app.state.model = os.getenv("OPENAI_MODEL", "gpt-4.1-mini")
        if client_factory is not None:
            app.state.client = client_factory()
        elif key:
            app.state.client = AsyncOpenAI(api_key=key, base_url="https://api.openai.com/v1",
                                           max_retries=0, timeout=TIMEOUT)
        else:
            app.state.client = None
        try:
            yield
        finally:
            if app.state.client:
                await app.state.client.close()

    app = FastAPI(title="Bibel-App", lifespan=lifespan)
    app.include_router(profile_routes(budget))
    app.add_middleware(LimitBody)
    origins = [f"http://{host}:{port}" for host in ("localhost", "127.0.0.1") for port in (8081, 8094)]
    if extra_origin := os.getenv("BIBLE_WEB_ORIGIN"):
        origins.append(extra_origin.rstrip("/"))
    app.add_middleware(CORSMiddleware, allow_origins=origins, allow_methods=["GET", "POST", "PATCH", "DELETE"],
                       allow_headers=["Content-Type", "Authorization"])

    @app.exception_handler(RequestValidationError)
    async def invalid_input(request, error):
        # The default validation response includes the submitted content.
        return JSONResponse({"detail": "Frage oder Gesprächsverlauf ungültig oder zu lang."}, 422)

    @app.get("/health")
    async def health():
        return {"status": "ok"}

    @app.get("/chat/sources", response_model=list[SourceCredit])
    async def sources():
        return [study.credit for study in STUDIES]

    @app.post("/chat", response_model=ChatAnswer)
    async def chat(body: ChatQuestion, request: Request):
        if not body.consent:
            raise HTTPException(403, "Für die Weitergabe an OpenAI ist eine Zustimmung erforderlich.")
        if body.perspectives and not body.perspectiveConsent:
            raise HTTPException(403, "Für diese Gesprächsperspektiven fehlt die separate Zustimmung.")
        if request.app.state.client is None:
            raise HTTPException(503, "Die Begleitung ist gerade nicht verfügbar. Versuche es später erneut.")
        previous = next((t.text for t in reversed(body.history) if t.role == "user"), "")
        try:
            terms = match_terms(body.question)
            # Only carry over the topic on an explicit follow-up without a new term.
            subject = body.question if terms else study_query(body.question, previous)
            if not terms and subject != body.question:
                terms = match_terms(subject)
            people = match_people(body.question, previous)
            query = subject if terms or body.includeCommentary else body.question
            topic_refs = topic_references(query) if body.includeCommentary else ()
            glossary_refs = [ref for term in terms for ref in term["belege"]]
            witnesses = await run_in_threadpool(find_witnesses, query, previous if query != previous else "",
                                                topic_refs=[*topic_refs, *glossary_refs, *person_witnesses(people)], edition=body.edition)
            missing_reference = not witnesses and chat_reference(body.edition).search(folded(body.question)) is not None
            if not missing_reference and not await run_in_threadpool(budget.reserve):
                raise HTTPException(429, "Die Begleitung ist gerade nicht verfügbar. Versuche es später erneut.")
        except (sqlite3.Error, psycopg.Error):
            raise HTTPException(503, "Die Datenbank des Bibelchats ist gerade nicht erreichbar.") from None
        if missing_reference:
            reply = ChatAnswer(answer=NO_EVIDENCE)
        else:
            studies = select_studies(query, witnesses if body.edition == "luther" else [], topic_refs, body.perspectives, body.question) if body.includeCommentary else []
            reply = await ask_model(request.app.state.client, request.app.state.model, body, witnesses, studies, terms, people)
        if body.speak:
            try:
                if not await run_in_threadpool(budget.reserve):
                    reply.voiceNotice = "Die Sprachausgabe ist gerade nicht verfügbar."
                else:
                    async with asyncio.timeout(TIMEOUT):
                        speech = await request.app.state.client.audio.speech.create(
                            model="gpt-4o-mini-tts", voice="onyx", input=reply.answer, response_format="pcm",
                            instructions="Sprich Deutsch mit sonorer männlicher Stimme, freundlich und zugewandt, wie im persönlichen Gespräch. "
                                         "Betone sinntragende Wörter natürlich. Lies nur den Antworttext. "
                                         + VOICE_DIRECTION[reply.tone],
                        )
                    reply.audio = base64.b64encode(speech.content).decode("ascii")
            except (TimeoutError, APIError, sqlite3.Error, psycopg.Error):
                reply.voiceNotice = "Die Stimme ist momentan nicht verfügbar. Du kannst die Antwort hier lesen."
        return reply

    @app.middleware("http")
    async def no_store(request, call_next):
        response = await call_next(request)
        if request.url.path == "/chat" and response.status_code >= 400:
            logging.getLogger(__name__).warning("Chat-Anfrage fehlgeschlagen (HTTP %d)", response.status_code)
        response.headers["Cache-Control"] = "no-store"
        return response

    return app


app = create_app()
