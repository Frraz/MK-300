#!/usr/bin/env bash
# Para o app MK-300 (Ubuntu/Linux). Veja start.md.
cd "$(dirname "$0")/app"
exec node scripts/stop.mjs
