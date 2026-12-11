#!/usr/bin/env bash
# Cria os atalhos do app MK-300 no Ubuntu (GNOME). Pode rodar de novo quando quiser (ex.: se mudar a pasta de lugar).
#   - menu de aplicativos: "MK-300" (clique direito → "Parar MK-300")
#   - área de trabalho: "Abrir MK-300" e "Parar MK-300"
set -euo pipefail
RAIZ="$(cd "$(dirname "$(readlink -f "$0")")/.." && pwd)"
SCRIPT="$RAIZ/atalhos/mk300.sh"
ICONE="$RAIZ/app/public/icone.svg"
ICONE_PARAR="$RAIZ/atalhos/icone-parar.svg"
MESA="$(xdg-user-dir DESKTOP 2>/dev/null || echo "$HOME/Desktop")"
MENU="$HOME/.local/share/applications"
chmod +x "$SCRIPT" "$RAIZ/start.sh" "$RAIZ/stop.sh" "$RAIZ/start-rede.sh"
mkdir -p "$MENU" "$MESA"

# Exec com aspas: a pasta tem espaço e acento
entrada() { # nome comentário exec ícone [extra]
  cat <<DESK
[Desktop Entry]
Type=Application
Version=1.0
Name=$1
Comment=$2
Exec="$SCRIPT"$3
Icon=$4
Terminal=false
Categories=AudioVideo;Audio;Music;
StartupNotify=false
DESK
}

{
  entrada "MK-300" "Presets, medição e guia da pedaleira M-VAVE MK-300" "" "$ICONE"
  echo "Keywords=mk300;pedaleira;guitarra;presets;timbre;"
  echo "Actions=parar;"
  echo
  echo "[Desktop Action parar]"
  echo "Name=Parar MK-300"
  echo "Exec=\"$SCRIPT\" --parar"
} > "$MENU/mk300.desktop"
entrada "Abrir MK-300" "Abre o app da pedaleira (liga o servidor local se precisar)" "" "$ICONE" > "$MESA/mk300-abrir.desktop"
entrada "Parar MK-300" "Desliga o servidor local do app da pedaleira" " --parar" "$ICONE_PARAR" > "$MESA/mk300-parar.desktop"

for f in "$MENU/mk300.desktop" "$MESA/mk300-abrir.desktop" "$MESA/mk300-parar.desktop"; do
  chmod +x "$f"
  gio set "$f" metadata::trusted true 2>/dev/null || true
done
command -v update-desktop-database >/dev/null && update-desktop-database "$MENU" 2>/dev/null || true

echo "Atalhos criados:"
echo "  menu de aplicativos: MK-300 (clique direito → Parar MK-300)"
echo "  área de trabalho:    Abrir MK-300 · Parar MK-300  ($MESA)"
echo "Se o ícone da área de trabalho aparecer com um X ou não abrir: clique direito → Permitir execução."
