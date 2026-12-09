#!/usr/bin/env bash
# Inicia o app MK-300 visível na rede local (celular, tablet, outro PC). Veja start.md.
exec bash "$(dirname "$0")/start.sh" --rede "$@"
