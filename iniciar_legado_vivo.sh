#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

if ! command -v node >/dev/null 2>&1; then
  echo "Necesitas instalar Node.js (version 18 o superior) desde https://nodejs.org"
  exit 1
fi

URL="http://127.0.0.1:4173"
echo ""
echo "  Iniciando Legado Vivo en: $URL"
echo "  (Pulsa Ctrl+C para cerrar cuando termines)"
echo ""

(
  sleep 1
  if command -v xdg-open >/dev/null 2>&1; then
    xdg-open "$URL" >/dev/null 2>&1 || true
  elif command -v open >/dev/null 2>&1; then
    open "$URL" >/dev/null 2>&1 || true
  fi
) &

exec node server/index.mjs
