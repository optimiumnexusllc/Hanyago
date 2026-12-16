# vps : héberger plusieurs SaaS sur un même serveur

`vps` est un outil en une commande pour un serveur Ubuntu qui accueille plusieurs plateformes (Sondaa, TaaGo, d'autres SaaS, un site existant). Il installe devant elles un **Caddy frontal commun**, seul à ouvrir les ports 80 et 443. Ce Caddy obtient les certificats HTTPS de tous les domaines et envoie chaque domaine à la bonne application par le réseau Docker `edge`.

```
Internet ──80/443──► Caddy frontal (/opt/edge)
                       ├─ api.sondaa.com, admin.sondaa.com ──► Sondaa (/opt/sondaa)
                       ├─ pangea-carbon.com ─────────────────► site existant (son nginx, inchangé)
                       └─ app.autre-saas.com ────────────────► toute application Docker Compose (/opt/apps/<nom>)
```

Chaque opération qui peut couper un service se contrôle elle-même et revient en arrière seule en cas d'échec : configuration de Caddy refusée, bascule d'un site existant, déploiement d'une nouvelle version.

## Installation

```bash
curl -fsSL https://raw.githubusercontent.com/optimiumnexusllc/Sondaa/main/hebergement/installer.sh | sudo bash
```

L'outil s'installe dans `/usr/local/sbin/vps` et ses réglages dans `/etc/vps.conf`. `vps mettre-a-jour` le met à jour.

## Mettre un serveur en service, de bout en bout

| Étape | Commande | Ce qui se passe |
|---|---|---|
| 1. Préparer | `vps preparer --email tech@sondaa.com` | Docker, pare-feu (22, 80, 443), fail2ban, mises à jour de sécurité automatiques, swap de 4 Go, Caddy frontal. Rien n'est arrêté ; le fuseau horaire et les conteneurs en place ne sont pas touchés |
| 2. SSH par clé | `vps preparer --ssh-cle-seulement` | Coupe la connexion par mot de passe. **Avant**, testez depuis votre ordinateur : `ssh -o PreferredAuthentications=publickey root@<IP>` |
| 3. DNS | chez votre registraire | Un enregistrement A par domaine vers l'IP du serveur (`api`, `admin`…) |
| 4. Plateforme | `vps installer sondaa --api api.sondaa.com --admin admin.sondaa.com --admin-email admin@sondaa.com` | Installation complète de Sondaa en mode partagé : base, secrets, sauvegardes, données initiales, super-administrateur, déploiement continu. Le jeton GitHub est demandé masqué |
| 5. Site existant | `vps site existant pangea-carbon_nginx` | Le site qui tenait les ports 80/443 passe derrière le Caddy frontal (voir plus bas) |
| 6. Exploitation | `vps planifier` | Sauvegarde chaque nuit à 2 h 30, surveillance de tous les domaines toutes les 15 minutes |
| 7. Contrôle | `vps etat` | Tableau de bord : domaines, réponses HTTP, jours restants des certificats, conteneurs, sauvegardes |

`vps recettes` liste les plateformes installables en une commande (`sondaa`, `taago`).

## Ajouter un autre SaaS

Toute application livrée avec un `docker-compose.yml` s'installe ainsi :

```bash
vps app installer crm --compose https://exemple.com/crm/docker-compose.yml --env ./crm.env \
    --route crm.mondomaine.com=web:3000 --route api.crm.mondomaine.com=api:8080
```

- L'application vit dans `/opt/apps/crm`, sous le nom de projet Docker `crm`.
- Les services routés rejoignent le réseau `edge` sous les noms `crm-web` et `crm-api`. Leurs ports publiés sont retirés : seul le Caddy frontal reçoit le trafic.
- Le `docker-compose.yml` d'origine n'est pas modifié. Les réglages de `vps` vont dans `docker-compose.vps.yml`.
- Mise à jour : `vps app deployer crm`. Les nouvelles images sont téléchargées puis démarrées. Si un conteneur boucle ou reste en mauvaise santé, la version précédente est remise en service, et une alerte part si elle est réglée.
- `vps app liste`, `vps app journal crm`, `vps app redemarrer crm`, `vps app arreter crm`.

Ce qu'une application doit fournir :
- un `docker-compose.yml` dont les services web écoutent sur un port interne (pas besoin de publier de port) ;
- un contrôle de santé (`healthcheck`) sur ses services principaux, pour que le déploiement juge vraiment de son état ;
- ses données dans des volumes Docker. Ses bases PostgreSQL sont sauvegardées d'office.

Un domaine vers un conteneur déjà en place, sans installation : `vps site ajouter blog blog.mondomaine.com=blog-web:80`. Pour le retirer : `vps site retirer blog`.

## Faire passer un site existant derrière le Caddy frontal

`vps site existant <conteneur>` s'applique à un site lancé par Docker Compose qui tient lui-même les ports 80/443, typiquement un nginx avec certbot.

1. Tout est lu sur le conteneur : projet, service, fichier compose, réseau. Les domaines sont lus dans la configuration nginx ; on peut aussi les donner avec `--domaines a.com,www.a.com`.
2. Le Caddy frontal rejoint le réseau du site. Le site est déclaré et vérifié avant toute coupure.
3. Une copie du `docker-compose.yml` du site est gardée (`.avant-vps-<date>`), puis seul son bloc `ports` est retiré.
4. Bascule : le site redémarre sans ports et le Caddy frontal prend les ports 80/443. La coupure dure quelques secondes.
5. Chaque domaine est contrôlé. Si l'un d'eux ne répond pas, **tout revient automatiquement à l'état d'origine** : compose restauré, site de nouveau sur 80/443, Caddy frontal arrêté.

La configuration nginx du site ne change pas : Caddy lui transmet le trafic en HTTPS (ou en HTTP avec `--http`). Ensuite, le certificat public est géré par Caddy et le renouvellement certbot du site ne sert plus.

## Sauvegardes et alertes

- `vps sauvegarder` sauvegarde chaque conteneur PostgreSQL en service avec `pg_dumpall` compressé, contrôlé et lisible par root seulement. Il sauvegarde aussi la configuration du serveur : sites, compose, `.env` des applications. Le tout va dans `/var/backups/vps`, conservé `VPS_RETENTION_JOURS` jours (14 par défaut).
- Une plateforme qui a déjà sa propre sauvegarde (service `backup`, comme Sondaa et TaaGo) est laissée à celle-ci. `--toutes` force la sauvegarde de toutes les bases.
- `vps restaurer <conteneur> <fichier.sql.gz>` restaure une sauvegarde, après confirmation et après une sauvegarde de l'état courant.
- Alertes : renseignez `VPS_ALERTE_URL` dans `/etc/vps.conf` avec un webhook entrant Slack, Discord, Teams ou Google Chat. Une alerte part quand un domaine ne répond plus, qu'un certificat expire dans moins de 14 jours, que le disque dépasse 85 %, qu'une sauvegarde échoue ou qu'un déploiement est annulé.
- Copie hors du serveur : `/var/backups/vps` est à recopier ailleurs, par exemple avec la sauvegarde distante de Sondaa (`deploy/scripts/backup-offsite.sh`) ou les instantanés de l'hébergeur.

## Fichiers sur le serveur

| Chemin | Contenu |
|---|---|
| `/usr/local/sbin/vps`, `/etc/vps.conf` | l'outil et ses réglages |
| `/opt/edge` | Caddy frontal : `docker-compose.yml`, `Caddyfile`, `sites/*.caddy` (un fichier par site), `docker-compose.override.yml` (réseaux des sites existants) |
| `/opt/apps/<nom>` | applications installées par `vps app installer` |
| `/opt/sondaa`, `/opt/taago` | plateformes installées par leur recette |
| `/var/backups/vps` | sauvegardes |
| `/var/log/vps.log` | journal de toutes les opérations |

## Tests

`hebergement/tests/integration.sh` fait tourner l'outil sur un vrai Docker, à chaque modification, dans la CI. Le test couvre :
- un site existant qui tient les ports 80/443 ;
- une bascule ratée puis annulée d'elle-même, puis une bascule réussie ;
- une application générique ;
- un déploiement cassé, remplacé par la version précédente ;
- l'ajout et le retrait d'un site à chaud ;
- la sauvegarde PostgreSQL ;
- le tableau de bord et la surveillance.
