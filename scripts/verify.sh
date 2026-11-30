

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
RESULTS=()
FAILED=0

record() {
  if [ "$1" -eq 0 ]; then RESULTS+=("OK      $2"); else RESULTS+=("FALLA   $2"); FAILED=1; fi
}

step() {
  local name="$1" dir="$2"
  shift 2
  echo ""
  echo "=================================================="
  echo ">> $name   ($dir: $*)"
  echo "=================================================="
  (cd "$ROOT/$dir" && "$@")
  record $? "$name"
}

# --- Revisiones de higiene del repositorio -------------------------------
cd "$ROOT" || exit 1

echo ""
echo ">> Restos de conflictos de mezcla"
if grep -rnE "^(<<<<<<<|=======|>>>>>>>)|^\s*(feature\s*/\s*[a-z-]+|develop)\s*;?\s*$" \
  frontend/src backend/src backend/test --include=*.ts --include=*.tsx --include=*.css; then
  record 1 "higiene - restos de conflictos"
else
  record 0 "higiene - restos de conflictos"
fi

echo ""
echo ">> Archivos de secretos subidos a Git"
SECRETS=$(git ls-files | grep -E "(^|/)\.env($|\.)" | grep -v "\.example$")
if [ -n "$SECRETS" ]; then
  echo "$SECRETS"
  record 1 "higiene - secretos en Git"
else
  record 0 "higiene - secretos en Git"
fi

echo ""
echo ">> Carpetas de rutas dinámicas mal nombradas"
if find frontend/src/app -type d -name id | grep .; then
  record 1 "higiene - carpeta 'id' sin corchetes"
else
  record 0 "higiene - carpeta 'id' sin corchetes"
fi

# --- Backend ----------------------------------------------------------------
step "backend  - lint"             backend  npm run lint
step "backend  - pruebas unitarias" backend  npm test
step "backend  - build"            backend  npm run build
if [ "${1:-}" = "--e2e" ]; then
  step "backend  - integración"    backend  npm run test:e2e
fi

# --- Frontend ---------------------------------------------------------------
step "frontend - lint"             frontend npm run lint
step "frontend - build"            frontend npm run build

echo ""
echo "=================================================="
echo " RESUMEN"
echo "=================================================="
printf '%s\n' "${RESULTS[@]}"
echo ""
if [ "$FAILED" -eq 0 ]; then echo "Todo en verde."; else echo "Hay verificaciones que fallaron."; fi
exit "$FAILED"