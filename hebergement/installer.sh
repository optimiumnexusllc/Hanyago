#!/usr/bin/env bash
# Installe l'outil « vps » sur un serveur Ubuntu (ou le met à jour).
#   curl -fsSL https://raw.githubusercontent.com/optimiumnexusllc/Sondaa/main/hebergement/installer.sh | sudo bash
# Ne change rien d'autre au serveur : la préparation se fait ensuite avec « vps preparer ».
set -Eeuo pipefail

# tout le script est dans main : un téléchargement coupé en « curl | bash » n'exécute rien à moitié
main() {

SOURCE=${VPS_SOURCE:-optimiumnexusllc/Sondaa}
BRANCHE=${VPS_BRANCHE:-main}
RAW="https://raw.githubusercontent.com/$SOURCE/$BRANCHE"

[[ $EUID -eq 0 ]] || { echo "✗ Lancez en root : curl -fsSL $RAW/hebergement/installer.sh | sudo bash" >&2; exit 1; }
command -v curl >/dev/null || { apt-get update -qq && apt-get install -yq curl >/dev/null; }

tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT
curl -fsSL --retry 3 "$RAW/hebergement/vps" -o "$tmp"
bash -n "$tmp" || { echo "✗ Fichier téléchargé invalide : rien n'a été installé" >&2; exit 1; }
install -m 750 "$tmp" /usr/local/sbin/vps

if [[ ! -f /etc/vps.conf ]]; then
  cat > /etc/vps.conf <<CONF
# Réglages de l'outil vps (lu à chaque commande)
# Dépôt d'où viennent vps et les fichiers du Caddy frontal
VPS_SOURCE=$SOURCE
# Jours de conservation des sauvegardes locales (/var/backups/vps)
VPS_RETENTION_JOURS=14
# Alerte : adresse d'un webhook entrant Slack, Discord, Teams ou Google Chat, sans guillemets (vide = journal seulement)
VPS_ALERTE_URL=
CONF
  chmod 600 /etc/vps.conf
fi
touch /var/log/vps.log && chmod 640 /var/log/vps.log
cat > /etc/logrotate.d/vps <<'ROT'
/var/log/vps.log {
  weekly
  rotate 8
  compress
  missingok
  notifempty
}
ROT

echo "✓ vps $(vps version) installé dans /usr/local/sbin/vps (réglages : /etc/vps.conf)"
echo
echo "Étapes suivantes :"
echo "  vps preparer --email vous@domaine        sécurise le serveur et installe le Caddy frontal"
echo "  vps installer sondaa                      installe Sondaa (ou : vps recettes)"
echo "  vps site existant <conteneur-nginx>       fait passer un site existant derrière le Caddy frontal"
echo "  vps planifier                             sauvegardes nocturnes et surveillance"
echo "  vps aide                                  toutes les commandes"
}

main "$@"
