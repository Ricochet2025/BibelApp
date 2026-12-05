"""Start the Mac development API on loopback and, optionally, one LAN address."""

import argparse
import os
import socket
import subprocess
import sys
from contextlib import ExitStack
from ipaddress import IPv4Address
from pathlib import Path

import uvicorn
from dotenv import load_dotenv

from .local_postgres import APP_URL


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--lan", type=IPv4Address, help="Zusätzliche lokale IPv4-Adresse für den iPhone-Test")
    args = parser.parse_args()
    hosts = ["127.0.0.1"]
    if args.lan and str(args.lan) not in hosts:
        if args.lan.is_unspecified:
            parser.error("Die konkrete Adresse der WLAN-Schnittstelle angeben.")
        hosts.append(str(args.lan))

    load_dotenv(Path(__file__).with_name(".env.local"))
    if not os.getenv("DATABASE_URL"):
        subprocess.run([sys.executable, "-m", "backend.local_postgres", "start"], check=True)
        os.environ["DATABASE_URL"] = APP_URL
    config = uvicorn.Config("backend.app:app", access_log=False)
    with ExitStack() as stack:
        sockets = [stack.enter_context(socket.create_server((host, 8000))) for host in hosts]
        uvicorn.Server(config).run(sockets=sockets)


if __name__ == "__main__":
    main()
