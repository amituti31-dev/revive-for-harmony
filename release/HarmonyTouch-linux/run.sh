#!/bin/sh
# Starts the Harmony programming app. First run creates a Python virtual environment next to this
# script and installs its one dependency (hidapi). Needs python3 with venv, and ssh/scp for the Touch.
set -e
cd "$(dirname "$0")"
if [ ! -x .venv/bin/python ]; then
    echo "First run: creating .venv and installing hidapi..."
    python3 -m venv .venv
    .venv/bin/pip install --quiet hidapi
fi
chmod +x runtime/node 2>/dev/null || true
exec .venv/bin/python app.py "$@"
