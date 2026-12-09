#!/usr/bin/env bash
# Inicia o app MK-300 (Ubuntu/Linux). Veja start.md.
set -e
command -v node >/dev/null 2>&1 || { echo "Node.js não encontrado. Veja start.md para instalar (Node 20 ou mais novo)."; exit 1; }
cd "$(dirname "$0")/app"
exec node scripts/start.mjs "$@"
