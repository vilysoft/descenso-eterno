#!/usr/bin/env bash
# Une las partes de src/ en un solo index.html
set -euo pipefail
cd "$(dirname "$0")"
{ cat src/pagina.html; echo '<script>'; cat src/juego.js src/escenarios.js src/dibujo.js; echo '</script>'; echo '</body></html>'; } > index.html
echo "index.html listo"
