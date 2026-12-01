"""Contract checks use an isolated budget and the real SDK with an in-memory transport."""

import json
import os
import sqlite3
import tempfile
import unittest
import uuid
from concurrent.futures import ThreadPoolExecutor
from contextlib import closing
from pathlib import Path
from unittest.mock import patch

import httpx2
import psycopg
from fastapi.testclient import TestClient
from openai import AsyncOpenAI

from .app import MAX_BODY, RULES, create_app
from .budget import Budget
from .scripture import SCRIPTURE, find_witnesses


class ChatContract(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.budget = Budget(None, Path(self.temp.name) / "budget.sqlite", 3)
        self.outgoing = []
        self.generated = {"kind": "answer", "answer": "Das Bild drückt Fürsorge aus.", "witness_numbers": [1]}
        self.provider_status = 200

        def respond(request):
            self.outgoing.append(json.loads(request.content))
            if self.provider_status != 200:
                return httpx2.Response(self.provider_status, json={"error": {"message": "Test"}})
            return httpx2.Response(200, json={
                "id": "test", "object": "response", "model": "local-test", "created_at": 1,
                "status": "completed", "output": [{
                    "id": "msg", "type": "message", "role": "assistant", "status": "completed",
                    "content": [{"type": "output_text", "annotations": [], "text": json.dumps(self.generated)}],
                }],
            })

        def fake_client():
            return AsyncOpenAI(api_key="test", max_retries=0,
                               http_client=httpx2.AsyncClient(transport=httpx2.MockTransport(respond)))

        self.api = self.enterContext(TestClient(create_app(self.budget, fake_client)))

    def post(self, **fields):
        return self.api.post("/chat", json={"consent": True, "question": "Was bedeutet Psalm 23,1?", **fields})

    def test_exact_citation_and_provider_contract(self):
        reply = self.post(history=[{"role": "user", "text": "Was ist ein Psalm?"}])
        self.assertEqual(reply.status_code, 200, reply.text)
        self.assertEqual(reply.json()["citations"], [find_witnesses("Ps 23,1")[0].model_dump()])
        sent = self.outgoing[0]
        self.assertEqual(sent["instructions"], RULES)
        self.assertFalse(sent["store"])
        self.assertEqual(sent["max_output_tokens"], 700)
        self.assertEqual(sent["text"]["format"]["type"], "json_schema")
        self.assertTrue(sent["text"]["format"]["strict"])
        self.assertEqual(json.loads(sent["input"])["history"][0]["role"], "user")
        self.assertEqual(reply.headers["cache-control"], "no-store")
        with closing(sqlite3.connect(self.budget.sqlite_path)) as db:
            self.assertEqual(db.execute("SELECT * FROM chat_budget").fetchall(), [(1, 1)])

    def test_consent_validation_and_size_before_spend(self):
        self.assertEqual(self.post(consent=False).status_code, 403)
        self.assertEqual(self.post(consent="true").status_code, 422)
        self.assertEqual(self.post(question=" ").status_code, 422)
        text = "privater Inhalt " * 111
        reply = self.post(question=text)
        self.assertEqual(reply.status_code, 422)
        self.assertNotIn("privater Inhalt", reply.text)
        self.assertEqual(self.post(question="x" * MAX_BODY).status_code, 413)
        self.assertEqual(self.post(history=[{"role": "system", "text": "falsch"}]).status_code, 422)
        self.assertEqual(self.outgoing, [])

    def test_perspectives_require_session_consent_and_explicit_selection(self):
        self.assertEqual(self.post(perspectives=["catholic"]).status_code, 403)
        self.assertEqual(self.post(name="Anna").status_code, 422)
        self.assertEqual(self.outgoing, [])
        self.assertEqual(self.post(perspectiveConsent=True).status_code, 200)
        self.assertNotIn("requested_perspectives", json.loads(self.outgoing[-1]["input"]))
        self.assertEqual(self.post(perspectiveConsent=True, perspectives=["jewish", "jewish"]).status_code, 200)
        context = json.loads(self.outgoing[-1]["input"])
        self.assertEqual(context["requested_perspectives"], ["jüdisch"])
        self.assertNotIn("name", context)
        self.assertNotIn("source", context)

    def test_validation_of_unverified_evidence(self):
        self.generated["witness_numbers"] = [999]
        self.assertEqual(self.post().status_code, 502)
        self.generated["kind"] = "off_topic"
        reply = self.post(question="Wie wird das Wetter?").json()
        self.assertEqual(reply["citations"], [])
        self.assertNotIn("Fürsorge", reply["answer"])

    def test_broken_provider_and_persistent_cap(self):
        self.provider_status = 500
        for _ in range(self.budget.limit):
            self.assertEqual(self.post().status_code, 502)
        self.assertEqual(self.post().status_code, 429)
        self.assertEqual(len(self.outgoing), self.budget.limit)
        reopened = Budget(None, self.budget.sqlite_path, self.budget.limit)
        reopened.initialize()
        self.assertFalse(reopened.reserve())

    def test_cors_and_missing_service_key(self):
        def preflight(origin):
            return self.api.options("/chat", headers={"Origin": origin,
                "Access-Control-Request-Method": "POST", "Access-Control-Request-Headers": "content-type"})
        self.assertEqual(preflight("http://localhost:8081").status_code, 200)
        self.assertNotIn("access-control-allow-origin", preflight("https://example.org").headers)
        with patch.dict(os.environ, {"OPENAI_API_KEY": ""}), TestClient(create_app(self.budget)) as local:
            self.assertEqual(local.get("/health").json(), {"status": "ok"})
            self.assertEqual(local.post("/chat", json={"consent": True, "question": "Psalm 23"}).status_code, 503)

    def test_parallel_limit(self):
        limited = Budget(None, Path(self.temp.name) / "parallel.sqlite", 5)
        limited.initialize()
        with ThreadPoolExecutor(max_workers=10) as pool:
            self.assertEqual(sum(pool.map(lambda _: limited.reserve(), range(24))), 5)


class Scripture(unittest.TestCase):
    def test_catalogue_and_source(self):
        source_file = SCRIPTURE.parents[3] / "Sources/deu1912_vpl.txt"
        with source_file.open(encoding="utf-8-sig") as source, closing(sqlite3.connect(
                f"{SCRIPTURE.as_uri()}?mode=ro", uri=True)) as db:
            rows = db.execute("SELECT book_code,chapter,verse,text FROM verses ORDER BY id")
            for line, (code, c, v, text) in zip(source, rows, strict=True):
                self.assertEqual(line.rstrip("\r\n"), f"{code} {c}:{v} {text}")
        self.assertEqual(find_witnesses("Was bedeutet 1. Korinther 13,13?")[0].bookId, "1co")
        self.assertEqual(find_witnesses("Wie verstehe ich JHN 3,16?")[0].bookId, "joh")
        self.assertEqual(find_witnesses("Psalm 119,105"), [])
        self.assertTrue(find_witnesses("Was hilft gegen Einsamkeit?"))
        self.assertIn(find_witnesses("Johannes 3,16")[0],
                      find_witnesses("Wie verstehe ich das praktisch?", "Was bedeutet Johannes 3,16?"))


@unittest.skipUnless(os.getenv("BIBLE_TEST_POSTGRES"), "kein PostgreSQL-Testserver konfiguriert")
class PostgresBudget(unittest.TestCase):
    def test_isolated_parallel_and_restart(self):
        dsn = os.environ["BIBLE_TEST_POSTGRES"]
        namespace = "bibel_test_" + uuid.uuid4().hex
        schema = psycopg.sql.Identifier(namespace)
        with psycopg.connect(dsn, autocommit=True) as db:
            db.execute(psycopg.sql.SQL("CREATE SCHEMA {}").format(schema))
            try:
                scoped = psycopg.conninfo.make_conninfo(dsn, options=f"-c search_path={namespace}")
                budget = Budget(scoped, "", 5)
                with ThreadPoolExecutor(max_workers=8) as pool:
                    list(pool.map(lambda _: budget.initialize(), range(3)))
                    accepted = list(pool.map(lambda _: budget.reserve(), range(24)))
                self.assertEqual(sum(accepted), 5)
                restarted = Budget(scoped, "", 5)
                restarted.initialize()
                self.assertFalse(restarted.reserve())
            finally:
                db.execute(psycopg.sql.SQL("DROP SCHEMA {} CASCADE").format(schema))
