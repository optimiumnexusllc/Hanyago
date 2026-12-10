#!/usr/bin/env bash
# Restaure la base depuis une sauvegarde (format pg_dump -Fc ou .sql.gz du service backup).
#   scripts/restore.sh backups/predeploy/hanyago-20261210T101500Z-avant-v1.4.0.dump
# ATTENTION : remplace toutes les données actuelles. Une sauvegarde de sécurité est prise avant.
set -Eeuo pipefail
APP_DIR=${APP_DIR:-/opt/hanyago}
cd "$APP_DIR"
FILE=${1:?usage : restore.sh <fichier de sauvegarde>}
[[ -f $FILE ]] || { echo "Introuvable : $FILE" >&2; exit 1; }
compose() { docker compose --env-file .env "$@"; }

if [[ ${FORCE:-} != yes ]]; then
  read -r -p "Remplacer TOUTES les données par $FILE ? Tapez RESTAURER : " ok
  [[ $ok == RESTAURER ]] || { echo "Annulé"; exit 1; }
fi
mkdir -p backups/predeploy
SAFETY="backups/predeploy/hanyago-$(date -u +%Y%m%dT%H%M%SZ)-avant-restauration.dump"
compose exec -T postgres pg_dump -U hanyago -d hanyago -Fc > "$SAFETY"
echo "Sauvegarde de sécurité : $SAFETY"

compose stop api
trap 'compose start api' EXIT
compose exec -T postgres psql -U hanyago -d postgres -qc "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname='hanyago' AND pid <> pg_backend_pid();" >/dev/null
compose exec -T postgres dropdb -U hanyago --if-exists hanyago
compose exec -T postgres createdb -U hanyago hanyago
case $FILE in
  *.sql.gz) gunzip -c "$FILE" | compose exec -T postgres psql -U hanyago -d hanyago -q -v ON_ERROR_STOP=1 ;;
  *.sql)    compose exec -T postgres psql -U hanyago -d hanyago -q -v ON_ERROR_STOP=1 < "$FILE" ;;
  *)        compose exec -T postgres pg_restore -U hanyago -d hanyago --no-owner < "$FILE" ;;
esac
echo "Base restaurée depuis $FILE"
