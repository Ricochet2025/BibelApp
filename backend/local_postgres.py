"""Manage the project's private, socket-only macOS PostgreSQL instance."""

import argparse
import fcntl
import os
import shlex
import sqlite3
import subprocess
from contextlib import closing
from pathlib import Path
from urllib.parse import quote

import psycopg

from .budget import Budget

STATE = Path(__file__).resolve().parent / ".state"
CLUSTER = STATE / "pg/data"
SOCKET = STATE / "pg/socket"
BIN = Path(os.getenv("BIBLE_PG_BIN", str(STATE / "postgres-runtime/native/bin")))
PORT = 5432
APP_URL = f"postgresql://bibel@/bibel?host={quote(str(SOCKET), safe='/')}&port={PORT}"
ADMIN_URL = APP_URL.replace("bibel@/bibel?", "bibel_owner@/postgres?")


def running():
    if not (CLUSTER / "PG_VERSION").is_file():
        return False
    return subprocess.run([BIN / "pg_ctl", "-D", CLUSTER, "status"],
                          stdout=subprocess.DEVNULL, check=False).returncode == 0


def start():
    if not (BIN / "pg_ctl").is_file():
        raise SystemExit("PostgreSQL 17 fehlt. Installationspfad über BIBLE_PG_BIN angeben.")
    SOCKET.mkdir(parents=True, mode=0o700, exist_ok=True)
    if not (CLUSTER / "PG_VERSION").exists():
        subprocess.run([BIN / "initdb", "-D", CLUSTER, "-U", "bibel_owner",
                        "--auth-local=trust", "--auth-host=reject", "--encoding=UTF8", "--locale=C"], check=True)
    if not running():
        options = ["-c", "listen_addresses=", "-k", str(SOCKET), "-p", str(PORT),
                   "-c", "unix_socket_permissions=0700", "-c", "max_connections=30"]
        subprocess.run([BIN / "pg_ctl", "-D", CLUSTER, "-l", STATE / "pg/server.log",
                        "-o", shlex.join(options), "-w", "start"], check=True)

    with psycopg.connect(ADMIN_URL, autocommit=True) as db:
        if not db.execute("SELECT 1 FROM pg_roles WHERE rolname='bibel'").fetchone():
            db.execute("CREATE ROLE bibel LOGIN")
        if not db.execute("SELECT 1 FROM pg_database WHERE datname='bibel'").fetchone():
            db.execute("CREATE DATABASE bibel OWNER bibel")
    print("PostgreSQL ist über den privaten Unix-Socket erreichbar.")


def import_sqlite_usage():
    local = STATE / "chat.sqlite"
    if not local.is_file():
        raise SystemExit("Es gibt keinen lokalen SQLite-Verbrauchszähler.")
    with closing(sqlite3.connect(f"{local.as_uri()}?mode=ro", uri=True)) as db:
        used, = db.execute("SELECT used FROM chat_budget WHERE id=1").fetchone()
    budget = Budget(APP_URL, local, 0)
    budget.initialize()
    with budget.connect() as db:
        row = db.execute("UPDATE chat_budget SET used=greatest(used,%s) WHERE id=1 RETURNING used",
                         (used,)).fetchone()
    print(f"SQLite-Verbrauch: {used}; übernommener PostgreSQL-Zähler: {row[0]}.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=["start", "stop", "url", "import-sqlite-usage"])
    action = parser.parse_args().action
    if action == "url":
        print(APP_URL)
        return
    os.umask(0o077)
    STATE.mkdir(parents=True, exist_ok=True, mode=0o700)
    with (STATE / "postgres.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        if action == "start":
            start()
        elif action == "import-sqlite-usage":
            import_sqlite_usage()
        elif running():
            subprocess.run([BIN / "pg_ctl", "-D", CLUSTER, "-m", "fast", "-w", "stop"], check=True)


if __name__ == "__main__":
    main()
