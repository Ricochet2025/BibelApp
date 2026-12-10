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
from .glossary import ENTRIES, match_terms
from .people import match_people, person_witnesses
from .scripture import SCRIPTURE, find_witnesses


class ChatContract(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.budget = Budget(None, Path(self.temp.name) / "budget.sqlite", 3)
        self.outgoing = []
        self.generated = {"tone": "calm", "kind": "answer", "answer": "Das Bild drückt Fürsorge aus.",
                          "witness_numbers": [1], "commentary_ids": []}
        self.provider_status = 200

        def respond(request):
            self.outgoing.append(json.loads(request.content))
            if self.provider_status != 200:
                return httpx2.Response(self.provider_status, json={"error": {"message": "Test"}})
            if request.url.path.endswith("/audio/speech"):
                return httpx2.Response(200, content=b"\x00\x01", headers={"Content-Type": "application/octet-stream"})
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

    def test_conversation_without_citations(self):
        self.generated.update(kind="conversation", answer="Er fehlt dir heute besonders.", tone="warm", witness_numbers=[])
        reply = self.post(question="Heute hätte mein Vater Geburtstag.")
        self.assertEqual(reply.status_code, 200)
        self.assertEqual(reply.json()["citations"], [])
        self.assertEqual(reply.json()["tone"], "warm")
        self.generated["witness_numbers"] = [1]
        self.assertEqual(self.post().status_code, 502)

    def test_voice_uses_verified_text_fixed_direction_and_budget(self):
        self.generated.update(kind="conversation", answer="Ich höre dir zu.", tone="warm", witness_numbers=[])
        reply = self.post(question="Heute fehlt er mir.", speak=True)
        self.assertEqual(reply.status_code, 200, reply.text)
        self.assertEqual(reply.json()["audio"], "AAE=")
        speech = self.outgoing[-1]
        self.assertEqual((speech["input"], speech["voice"], speech["response_format"]), ("Ich höre dir zu.", "onyx", "pcm"))
        self.assertIn("behutsam", speech["instructions"])
        self.assertIn("freundlich", speech["instructions"])
        self.assertNotIn("Heute fehlt", speech["instructions"])
        limited_voice = self.post(speak=True).json()
        self.assertIsNone(limited_voice["audio"])
        self.assertNotIn("guthaben", limited_voice["voiceNotice"].lower())
        self.assertEqual(len(self.outgoing), 3)
        limited_text = self.post()
        self.assertEqual(limited_text.status_code, 429)
        self.assertNotIn("guthaben", limited_text.json()["detail"].lower())

    def test_missing_reference_can_be_spoken_without_a_text_model_call(self):
        with patch("backend.app.find_witnesses", return_value=[]):
            reply = self.post(question="Psalm 999,1", speak=True)
        self.assertEqual(reply.status_code, 200)
        self.assertEqual(reply.json()["audio"], "AAE=")
        self.assertEqual(len(self.outgoing), 1)
        self.assertEqual(self.outgoing[0]["input"], reply.json()["answer"])
        self.assertEqual(self.outgoing[0]["voice"], "onyx")

    def test_selected_edition_reaches_model_and_controls_witness_in_text_and_voice(self):
        for edition, wording, spoken in [
            ("elberfelder1905", "Jehova ist mein Hirte", False),
            ("schlachter1951", "Der HERR ist mein Hirte", True),
        ]:
            reply = self.post(edition=edition, speak=spoken)
            self.assertEqual(reply.status_code, 200, reply.text)
            citation, = reply.json()["citations"]
            self.assertEqual((citation["edition"], citation["section"]), (edition, 22))
            self.assertIn(wording, citation["text"])
            model_call = self.outgoing[-2 if spoken else -1]
            context = json.loads(model_call["input"])
            self.assertEqual(context["translation"], citation["translation"])
            self.assertEqual(context["witnesses"][0]["text"], citation["text"])
        self.assertEqual(self.post(edition="Schlachter 2000").status_code, 422)

    def test_other_reader_editions_and_absent_verses(self):
        for edition, fragment in [("menge", "Im Anfang"), ("vulgata", "In principio"), ("septuaginta", "ἀρχῇ")]:
            witness, = find_witnesses("1. Mose 1,1", edition=edition)
            self.assertEqual(witness.edition, edition)
            self.assertIn(fragment, witness.text)
        self.assertEqual(find_witnesses("Matthäus 21,44", edition="schlachter1951"), [])
        self.assertEqual(find_witnesses("Johannes 3,16", edition="septuaginta"), [])
        self.assertTrue(find_witnesses("Hirte", edition="elberfelder1905"))
        self.assertEqual(find_witnesses("Wer ist gemeint?", "Psalm 23,1", edition="schlachter1951")[0].edition, "schlachter1951")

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

    def test_study_scope_and_attribution(self):
        self.generated["commentary_ids"] = ["nel-2023", "nel-2023"]
        response = self.post(question="Was geschieht in Apg 8,14–19?", includeCommentary=True)
        self.assertEqual(response.status_code, 200, response.text)
        sent = json.loads(self.outgoing[-1]["input"])
        self.assertEqual([w["reference"] for w in sent["witnesses"]],
                         [f"Apostelgeschichte 8,{v}" for v in range(14, 20)])
        self.assertEqual({s["id"] for s in sent["commentary"]}, {"nel-2023", "stevanus-2023"})
        self.assertIn("note", sent["commentary"][0])
        credits = response.json()["commentarySources"]
        self.assertEqual([c["id"] for c in credits], ["nel-2023"])
        self.assertEqual(credits[0]["authors"], ["Marius Nel"])
        self.assertEqual(response.json()["citations"][0]["verse"], 14)
        self.generated["commentary_ids"] = ["cohen-2019"]
        self.assertEqual(self.post(question="Apg 8,17", includeCommentary=True).status_code, 502)
        self.generated["kind"] = "no_evidence"
        self.assertEqual(self.post(question="Apg 8,17", includeCommentary=True).json()["commentarySources"], [])

    def test_natural_language_and_opt_in(self):
        q = "Haben die Menschen in Samaria in Zungen gesprochen?"
        self.assertEqual(self.post(question=q).json()["commentarySources"], [])
        self.assertNotIn("commentary", json.loads(self.outgoing[-1]["input"]))
        self.assertEqual(self.post(question=q, includeCommentary=True).status_code, 200)
        sent = json.loads(self.outgoing[-1]["input"])
        self.assertEqual({s["id"] for s in sent["commentary"]}, {"nel-2023", "stevanus-2023"})
        self.assertNotIn("requested_perspectives", sent)
        self.assertEqual(self.post(includeCommentary=True).status_code, 200)
        self.assertNotIn("commentary", json.loads(self.outgoing[-1]["input"]))

    def test_glossary_uses_local_witnesses_in_one_request(self):
        reply = self.post(question="Was unterscheidet Gnade und Vergebung?")
        self.assertEqual(reply.status_code, 200, reply.text)
        self.assertEqual(len(self.outgoing), 1)
        context = json.loads(self.outgoing[0]["input"])
        self.assertNotIn("commentary", context)
        self.assertEqual([row["term"] for row in context["glossary"]], ["Gnade", "Vergebung"])
        for row in context["glossary"]:
            self.assertGreaterEqual(len(row["witness_numbers"]), 2)
        first = reply.json()["citations"][0]
        self.assertEqual((first["bookId"], first["chapter"], first["verse"]), ("eph", 2, 8))
        self.assertNotIn("glossary", reply.json())

    def test_glossary_respects_passage_and_topic_changes(self):
        history = [{"role": "user", "text": "Was bedeutet Gnade?"}]
        self.post(question="Was heißt das praktisch?", history=history)
        context = json.loads(self.outgoing[-1]["input"])
        self.assertEqual(context["glossary"][0]["term"], "Gnade")
        self.post(question="Wie passt der Sabbat dazu?", history=history, includeCommentary=True)
        context = json.loads(self.outgoing[-1]["input"])
        self.assertEqual([row["term"] for row in context["glossary"]], ["Sabbat"])
        reply = self.post(question="Was bedeutet Bund in 1. Mose 17,7?")
        context = json.loads(self.outgoing[-1]["input"])
        self.assertEqual(context["glossary"][0]["witness_numbers"], [1])
        self.assertEqual(len(context["witnesses"]), 1)
        self.assertEqual(reply.json()["citations"][0]["verse"], 7)

    def test_glossary_contents_and_search_forms(self):
        seen = set()
        for row in ENTRIES:
            with self.subTest(term=row["begriff"]):
                for name in (row["begriff"], *row["suchformen"]):
                    self.assertEqual(match_terms(name), [row])
                    self.assertNotIn(name.casefold(), seen)
                    seen.add(name.casefold())
                self.assertGreaterEqual(len(row["belege"]), 2)
                for ref in row["belege"]:
                    witnesses = find_witnesses(ref)
                    self.assertEqual(len(witnesses), 1, ref)
                    verse = witnesses[0]
                    self.assertEqual(f"{verse.bookId.upper()} {verse.chapter}:{verse.verse}", ref)
        self.assertEqual(match_terms("Ich glaube, das ist ein Bundesland."), [])
        self.assertEqual(match_terms("Wann fahren die Busse?"), [])
        terms = match_terms("Schabbat, Sabbat, Gnade, Barmherzigkeit und Hoffnung")
        self.assertEqual([term["begriff"] for term in terms], ["Sabbat", "Gnade", "Barmherzigkeit"])

    def test_people_use_edition_parallels_and_verified_luther_witnesses(self):
        for question, name, parallel, reference in (
            ("Wer wird in Baruch 1,1 genannt?", "Maaseja, Großvater Baruchs", "Baruch 1,1", "Jeremia 32,12"),
            ("Wer ist in 1. Esdras 8,37 gemeint?", "Bebai, Vater des Sacharja", "1. Esdras 8,37", "Esra 8,11"),
        ):
            with self.subTest(question=question):
                reply = self.post(question=question)
                self.assertEqual(reply.status_code, 200, reply.text)
                context = json.loads(self.outgoing[-1]["input"])
                person, = context["people"]
                self.assertEqual(person["name"], name)
                self.assertIn(parallel, person["refs"])
                self.assertIn(parallel, person["selection"])
                self.assertTrue(person["sources"])
                self.assertNotIn("primary", person)
                witness = find_witnesses(reference)[0]
                self.assertEqual(context["witnesses"][0], {"number": 1, "reference": reference, "text": witness.text})
                self.assertEqual(reply.json()["citations"], [witness.model_dump()])
                self.assertTrue(all(w["reference"] != parallel for w in context["witnesses"]))

    def test_people_follow_up_namesake_and_unrelated_questions(self):
        history = [{"role": "user", "text": "Wie hängen Zaraias und Sebadja als Sohn Michaels zusammen?"}]
        reply = self.post(question="Und was bedeutet das praktisch?", history=history)
        self.assertEqual(reply.status_code, 200, reply.text)
        context = json.loads(self.outgoing[-1]["input"])
        self.assertEqual([p["name"] for p in context["people"]], ["Sebadja, Sohn Michaels"])
        self.assertEqual(context["witnesses"][0]["reference"], "Esra 8,8")
        self.assertIn("Möglicher Namensträger", context["people"][0]["selection"])

        self.post(question="Was sagt der Prophet Micha dazu?", history=history)
        self.assertNotIn("people", json.loads(self.outgoing[-1]["input"]))
        self.generated["kind"] = "off_topic"
        reply = self.post(question="Spielt Micha heute Fußball?", history=history)
        self.assertEqual(reply.json()["citations"], [])
        self.assertNotIn("people", json.loads(self.outgoing[-1]["input"]))

    def test_people_respect_passages_ranges_and_uncertain_relationships(self):
        subjects = lambda question: [p["primary"] for p in match_people(question)]
        self.assertEqual(subjects("1. Esdras 8,36–38"), ["tipnr-H0893H"])
        self.assertEqual(subjects("Bebai in Esra 8,1–10"), [])
        self.assertEqual(subjects("Bebai in Esra 8,7–9,1"), ["tipnr-H0893H"])
        self.assertEqual(subjects("Micha in Kapitel 3 des Prophetenbuches. Micha 3,1"), [])
        self.assertEqual(subjects("Wo steht Asaph in Sirach 1,3?"), [])
        self.assertEqual(subjects("Wer war Asaph, der Forstverwalter?"), [])
        self.assertEqual(subjects("Wer ist mit Micha in Nehemia 12,35 gemeint?"), ["tipnr-H4316G"])
        candidates = match_people("Sechanja in Nehemia 3,29")
        self.assertIn("bleibt offen", candidates[0]["note"])
        self.assertEqual(person_witnesses(match_people("1. Esdras 8,37")), ["EZR 8:11"])

    def test_public_catalog_contains_only_credits(self):
        result = self.api.get("/chat/sources")
        self.assertEqual(result.status_code, 200)
        credits = result.json()
        self.assertEqual(len({c["id"] for c in credits}), 10)
        allowed = {"id", "authors", "title", "year", "publication", "location", "doi", "sourceUrl",
                   "license", "licenseUrl", "attribution", "adaptation"}
        for credit in credits:
            self.assertEqual(set(credit), allowed)
            self.assertTrue(credit["location"])
        self.assertEqual(self.outgoing, [])

    def test_follow_up_and_new_reference(self):
        history = [{"role": "user", "text": "Wie liest man Gen 2,15?"}]
        self.post(question="Was sagt Schweid dazu?", history=history, includeCommentary=True)
        context = json.loads(self.outgoing[-1]["input"])
        self.assertEqual({s["id"] for s in context["commentary"]}, {"gertz-2024", "cohen-2019"})
        self.assertEqual(context["question"], "Was sagt Schweid dazu?")
        self.post(question="Und was sagt dazu Psalm 23,1?", history=history, includeCommentary=True)
        self.assertNotIn("commentary", json.loads(self.outgoing[-1]["input"]))

    def test_baptism_dialogue_is_thematic(self):
        self.post(question="Was unterscheidet Kindertaufe und Glaubenstaufe?", includeCommentary=True)
        context = json.loads(self.outgoing[-1]["input"])
        self.assertIn("nuessel-2021", [study["id"] for study in context["commentary"]])
        self.assertTrue(context["witnesses"])
        before = len(self.outgoing)
        reply = self.post(question="Taufe und Psalm 999,999?", includeCommentary=True)
        self.assertEqual((reply.json()["citations"], reply.json()["commentarySources"]), ([], []))
        self.assertEqual(len(self.outgoing), before)

    def test_anglican_eucharist_study_is_in_small_selection(self):
        self.post(question="Wie versteht man anglikanisch das Abendmahl?", includeCommentary=True)
        context = json.loads(self.outgoing[-1]["input"])
        self.assertEqual(context["commentary"][0]["id"], "olver-2026")
        self.assertLessEqual(len(context["commentary"]), 3)
        self.assertNotIn("requested_perspectives", context)
        self.post(question="Was bedeutet das Abendmahl?", perspectiveConsent=True,
                  perspectives=["anglican"], includeCommentary=True)
        self.assertEqual(json.loads(self.outgoing[-1]["input"])["commentary"][0]["id"], "olver-2026")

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
        reply = self.post(edition="schlachter1951", speak=True)
        self.assertEqual(reply.status_code, 200)
        safe = reply.json()
        self.assertEqual(safe["citations"], [])
        self.assertEqual(safe["commentarySources"], [])
        self.assertNotEqual(safe["answer"], self.generated["answer"])
        self.assertEqual(self.outgoing[-1]["input"], safe["answer"])
        self.assertEqual(safe["audio"], "AAE=")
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
