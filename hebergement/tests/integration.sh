#!/usr/bin/env bash
# Test d'intégration de vps sur un vrai Docker : Caddy frontal, bascule d'un site existant qui tient
# les ports 80/443, application générique, retour arrière d'un déploiement raté, sauvegardes.
# Domaines en .localhost : Caddy leur délivre un certificat interne, aucun accès à Internet nécessaire.
#
#   sudo bash hebergement/tests/integration.sh        (ports 80 et 443 libres requis)
# TEST_POSTGRES=0 : saute la sauvegarde PostgreSQL (machine sans accès à l'image postgres).
set -Eeuo pipefail

ROOT=$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)
W=$(mktemp -d /tmp/vps-test.XXXXXX)
export VPS_SRC=$ROOT EDGE_DIR=$W/edge APPS_DIR=$W/apps BACKUP_DIR=$W/sauvegardes VPS_LOG=$W/vps.log VPS_OUI=1 HEALTH_TIMEOUT=30
VPS="bash $ROOT/hebergement/vps"
IMG=${TEST_CADDY_IMAGE:-caddy:2-alpine}
n=0
ok() { n=$((n + 1)); printf '✓ %s\n' "$*"; }
fail() { printf '✗ %s\n' "$*" >&2; echo "--- journal vps"; tail -n 30 "$VPS_LOG" 2>/dev/null; exit 1; }
get() { curl -sk --max-time 10 --resolve "$1:443:127.0.0.1" "https://$1/"; }

cleanup() {
  set +e
  (cd "$W/ancien" 2>/dev/null && docker compose down -v >/dev/null 2>&1)
  (cd "$APPS_DIR/demo" 2>/dev/null && docker compose down -v >/dev/null 2>&1)
  (cd "$EDGE_DIR" 2>/dev/null && docker compose down -v >/dev/null 2>&1)
  docker rm -f vpstest-pg >/dev/null 2>&1
  docker network rm edge >/dev/null 2>&1
  docker rmi -f vpstest-demo:latest >/dev/null 2>&1
  rm -rf "$W"
}
trap cleanup EXIT

port_free() { ! (exec 3<>"/dev/tcp/127.0.0.1/$1") 2>/dev/null; }
for p in 80 443; do port_free "$p" || fail "Port $p déjà pris sur cette machine"; done

# ─── 1. un site existant tient les ports 80/443 (comme un nginx + certbot)
mkdir -p "$W/ancien"
cat > "$W/ancien/Caddyfile" <<'EOF'
{
	local_certs
}
ancien.localhost {
	respond "ancien site" 200
}
EOF
cat > "$W/ancien/docker-compose.yml" <<EOF
services:
  web:
    image: $IMG
    container_name: ancien_nginx
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./Caddyfile:/etc/caddy/Caddyfile:ro
    networks: [ancien_net]
networks:
  ancien_net:
    name: ancien_net
EOF
(cd "$W/ancien" && docker compose -p ancien up -d >/dev/null)
sleep 3
[[ $(get ancien.localhost) == "ancien site" ]] || fail "le site existant ne répond pas avant la bascule"
ok "site existant en service sur 80/443"

# ─── 2. Caddy frontal : installé mais pas démarré tant que les ports sont pris
EDGE_IMAGE=$IMG $VPS edge installer --email test@exemple.ne >/dev/null
if $VPS edge demarrer >/dev/null 2>&1; then fail "le Caddy frontal a démarré alors que les ports sont pris"; fi
ok "Caddy frontal refuse de démarrer sur des ports pris"

# ─── 3a. bascule qui échoue au contrôle (domaine que le site ne sert pas) : retour arrière automatique
if $VPS site existant ancien_nginx --domaines autre.localhost --https > "$W/rate.txt" 2>&1; then cat "$W/rate.txt"; fail "bascule vers un domaine non servi acceptée"; fi
grep -q "Bascule annulée" "$W/rate.txt" || { cat "$W/rate.txt"; fail "pas de retour arrière annoncé"; }
grep -q '"443:443"' "$W/ancien/docker-compose.yml" || fail "compose du site non restauré"
[[ ! -f $EDGE_DIR/sites/ancien.caddy ]] || fail "site du Caddy frontal non retiré"
sleep 2
[[ $(get ancien.localhost) == "ancien site" ]] || fail "le site n'a pas repris les ports 80/443"
[[ $(docker inspect -f '{{.State.Running}}' edge-caddy 2>/dev/null) != true ]] || fail "le Caddy frontal tourne encore"
ok "bascule ratée : site rendu à son état d'origine, automatiquement"

# ─── 3. bascule du site existant, avec contrôle
$VPS site existant ancien_nginx --domaines ancien.localhost --https > "$W/bascule.txt" 2>&1 || { cat "$W/bascule.txt"; fail "bascule refusée"; }
[[ $(docker inspect -f '{{.State.Running}}' edge-caddy) == true ]] || fail "Caddy frontal absent après la bascule"
[[ -z $(docker port ancien_nginx) ]] || fail "le site existant publie encore des ports"
grep -q '"80:80"' "$W/ancien/docker-compose.yml" && fail "le bloc ports n'a pas été retiré du compose"
ls "$W/ancien/"docker-compose.yml.avant-vps-* >/dev/null || fail "pas de copie de sauvegarde du compose"
[[ $(get ancien.localhost) == "ancien site" ]] || fail "le site ne répond pas par le Caddy frontal"
ok "site existant passé derrière le Caddy frontal (ports retirés, copie gardée, site joignable)"

# ─── 4. application générique : routée sans port publié
mkdir -p "$W/demo-src"
build_demo() {
  local msg=$1 cmd=$2
  printf ':80 {\n\trespond "%s" 200\n}\n' "$msg" > "$W/demo-src/Caddyfile"
  printf 'FROM %s\nCOPY Caddyfile /etc/caddy/Caddyfile\nCMD %s\n' "$IMG" "$cmd" > "$W/demo-src/Dockerfile"
  docker build -q -t vpstest-demo:latest "$W/demo-src" >/dev/null
}
build_demo "demo v1" '["caddy","run","--config","/etc/caddy/Caddyfile","--adapter","caddyfile"]'
cat > "$W/demo-compose.yml" <<'EOF'
services:
  web:
    image: vpstest-demo:latest
    ports: ["8089:80"]
    restart: unless-stopped
EOF
$VPS app installer demo --compose "$W/demo-compose.yml" --route demo.localhost=web:80 > "$W/demo.txt" 2>&1 || { cat "$W/demo.txt"; fail "installation de l'application refusée"; }
[[ $(get demo.localhost) == "demo v1" ]] || fail "l'application ne répond pas par son domaine"
port_free 8089 || fail "le port 8089 de l'application est publié"
ok "application générique servie par son domaine, sans port ouvert"

# ─── 5. déploiement raté : retour automatique à la version précédente
build_demo "demo v2" '["caddy","run","--config","/inexistant"]'
if $VPS app deployer demo > "$W/deploy.txt" 2>&1; then fail "un déploiement cassé a été accepté"; fi
grep -q "version précédente rétablie" "$W/deploy.txt" || { cat "$W/deploy.txt"; fail "pas de retour arrière annoncé"; }
sleep 2
[[ $(get demo.localhost) == "demo v1" ]] || fail "la version précédente ne répond pas après le retour arrière"
ok "déploiement cassé refusé, version précédente rétablie et en service"

# ─── 6. sites : liste, refus d'une configuration invalide, retrait
$VPS site liste | grep -q "demo.localhost" || fail "le site demo n'est pas listé"
if $VPS site ajouter casse "pas un domaine=web:80" >/dev/null 2>&1; then fail "domaine invalide accepté"; fi
$VPS site ajouter essai essai.localhost=demo-web:80 >/dev/null
[[ $(get essai.localhost) == "demo v1" ]] || fail "route ajoutée sans effet"
$VPS site retirer essai >/dev/null
[[ $(get essai.localhost) != "demo v1" ]] || fail "route retirée toujours active"
[[ $(get demo.localhost) == "demo v1" && $(get ancien.localhost) == "ancien site" ]] || fail "les autres sites ont souffert d'un rechargement"
ok "ajout et retrait de site à chaud, sans toucher aux autres"

# ─── 7. sauvegardes
if [[ ${TEST_POSTGRES:-1} == 1 ]]; then
  docker run -d --name vpstest-pg -e POSTGRES_USER=essai -e POSTGRES_PASSWORD=essai postgres:16-alpine >/dev/null
  for _ in $(seq 1 30); do docker exec vpstest-pg pg_isready -U essai >/dev/null 2>&1 && break; sleep 1; done
  docker exec vpstest-pg psql -q -U essai -c "create table t(x int); insert into t values (42);" >/dev/null
  $VPS sauvegarder >/dev/null
  f=$(find "$BACKUP_DIR/postgres/vpstest-pg" -name '*.sql.gz' | head -n 1)
  [[ -n $f ]] && gunzip -c "$f" | grep -q "COPY public.t" || fail "sauvegarde PostgreSQL absente ou vide"
  ok "base PostgreSQL sauvegardée et lisible"
else
  $VPS sauvegarder >/dev/null
fi
[[ -n $(find "$BACKUP_DIR/config" -name '*.tar.gz') ]] || fail "sauvegarde de configuration absente"
ok "configuration du serveur sauvegardée"

# ─── 8. tableau de bord et surveillance
$VPS etat > "$W/etat.txt" 2>&1 || { cat "$W/etat.txt"; fail "vps etat en échec"; }
grep -q "demo.localhost" "$W/etat.txt" && grep -q "ancien.localhost" "$W/etat.txt" || fail "domaines absents du tableau de bord"
$VPS surveiller > "$W/surv.txt" || { cat "$W/surv.txt"; fail "la surveillance signale un problème"; }
ok "tableau de bord et surveillance sans alerte"

echo
echo "$n vérifications « vps » réussies"
