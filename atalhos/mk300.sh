#!/usr/bin/env bash
# Abre o app MK-300 numa janela própria do navegador (e liga o servidor local se precisar).
#
#   atalhos/mk300.sh          abre o app
#   atalhos/mk300.sh --parar  desliga o servidor local
#
# Usado pelos ícones "Abrir MK-300" / "Parar MK-300" (instale com atalhos/instalar-ubuntu.sh).
# O endereço é fixo (http://127.0.0.1:5300) para o navegador lembrar a permissão de microfone e MIDI da aba Medir.
set -uo pipefail

# um clique no ícone não carrega o .zshrc/.bashrc: garante onde o node costuma estar
export PATH="$HOME/.local/bin:/usr/local/bin:/usr/bin:/bin:$PATH"
RAIZ="$(cd "$(dirname "$(readlink -f "$0")")/.." && pwd)"
URL="http://127.0.0.1:5300/"
LOG="$RAIZ/app/.mk300.log"
ICONE="$RAIZ/app/public/icone.svg"

# Mensagem no terminal; aberto por clique (sem terminal), vira notificação.
avisar() {
  echo "$1"
  if [[ ! -t 1 ]] && command -v notify-send >/dev/null 2>&1; then
    notify-send --app-name=MK-300 --icon="$ICONE" "MK-300" "$1" 2>/dev/null || true
  fi
}

if ! command -v node >/dev/null 2>&1; then
  avisar "Node.js não encontrado. Veja start.md para instalar (Node 20 ou mais novo)."
  exit 1
fi

cd "$RAIZ/app"

if [[ "${1:-}" == "--parar" ]]; then
  saida="$(node scripts/stop.mjs 2>&1)"
  avisar "${saida:-App MK-300 parado.}"
  exit 0
fi

# liga o servidor (o start.mjs não sobe duas vezes e reinstala o node_modules se precisar)
if ! curl -fs -o /dev/null --max-time 2 "${URL}api/dados"; then
  [[ -d node_modules ]] || avisar "Preparando o app (só na primeira vez, 1–2 minutos)…"
  if ! node scripts/start.mjs --sem-navegador >/dev/null 2>&1; then
    avisar "O app não subiu. Detalhes em $LOG"
    exit 1
  fi
fi

[[ -n "${MK300_SEM_JANELA:-}" ]] && { echo "App rodando em $URL"; exit 0; }

# abre em modo app (janela sem barra de endereço); sem Chromium, abre no navegador padrão
for nav in brave-browser brave google-chrome chromium chromium-browser microsoft-edge; do
  if command -v "$nav" >/dev/null 2>&1; then
    setsid -f "$nav" --app="$URL" >/dev/null 2>&1 </dev/null
    exit 0
  fi
done
xdg-open "$URL" >/dev/null 2>&1 &
