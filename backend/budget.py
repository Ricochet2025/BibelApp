"""Persist an atomic project-wide cap on outgoing model calls."""

import sqlite3
from contextlib import contextmanager, closing
from pathlib import Path

import psycopg


class Budget:
    def __init__(self, database_url, sqlite_path, limit):
        self.database_url = database_url
        self.sqlite_path = Path(sqlite_path)
        self.limit = limit

    @contextmanager
    def connect(self):
        if self.database_url:
            with psycopg.connect(self.database_url, connect_timeout=3) as db:
                db.execute("SET LOCAL statement_timeout = '4s'")
                yield db
        else:
            self.sqlite_path.parent.mkdir(parents=True, exist_ok=True)
            with closing(sqlite3.connect(self.sqlite_path, timeout=4)) as db, db:
                yield db

    def initialize(self):
        with self.connect() as db:
            if self.database_url:
                db.execute("SELECT pg_advisory_xact_lock(hashtext('bibelapp.chat_budget'))")
            db.execute("CREATE TABLE IF NOT EXISTS chat_budget (id INTEGER PRIMARY KEY, used INTEGER NOT NULL)")
            db.execute("INSERT INTO chat_budget(id,used) VALUES (1,0) ON CONFLICT(id) DO NOTHING")

    def reserve(self):
        placeholder = "%s" if self.database_url else "?"
        with self.connect() as db:
            result = db.execute(
                f"UPDATE chat_budget SET used=used+1 WHERE id=1 AND used < {placeholder}",
                (self.limit,),
            )
            return result.rowcount == 1
