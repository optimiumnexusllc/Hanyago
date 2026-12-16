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
- Mise à jour : `vps app deployer crm`. Les nouvelles images sont téléchargées ; si le registre est injoignable, rien ne change. Les images démarrées sont surveillées : si un conteneur boucle ou reste en mauvaise santé, la version précédente est remise en service et une alerte part. Le retour arrière porte sur les images : une migration de base déjà appliquée par la nouvelle version n'est pas annulée.
- `vps app liste`, `vps app journal crm`, `vps app redemarrer crm`, `vps app arreter crm`.

Ce qu'une application doit fournir :
- un `docker-compose.yml` dont les services web écoutent sur un port interne (pas besoin de publier de port) ;
- un contrôle de santé (`healthcheck`) sur ses services principaux, pour que le déploiement juge vraiment de son état ;
- ses données dans des volumes Docker. Ses bases PostgreSQL sont sauvegardées d'office.

Un domaine vers un conteneur déjà en place, sans installation : `vps site ajouter blog blog.mondomaine.com=blog-web:80`. Pour le retirer : `vps site retirer blog`.

## Faire passer un site existant derrière le Caddy frontal

`vps site existant <conteneur>` s'applique à un site lancé par Docker Compose qui tient lui-même les ports 80/443, typiquement un nginx avec certbot. À lancer de préférence dans `tmux`.

1. **Lecture.** Tout est lu sur le conteneur : projet, service, tous ses fichiers compose et son fichier d'environnement, réseau. Les domaines viennent de la configuration nginx complète (`nginx -T`) ; on peut aussi les donner avec `--domaines a.com,www.a.com`. Les noms joker sont refusés.
2. **Référence.** Chaque domaine est interrogé avant toute modification. Un domaine qui ne répond pas arrête tout : rien n'a changé.
3. **Mise en garde.** Si nginx filtre ou limite par adresse IP (`allow`, `limit_req`…), l'outil prévient : après la bascule, nginx voit l'adresse du Caddy frontal.
4. **Préparation sans coupure.** Le Caddy frontal rejoint le réseau du site et le site est déclaré et vérifié.
5. **Bascule.** Le `docker-compose.yml` du site n'est **pas modifié**. Un fichier à part, `docker-compose.vps-edge.yml`, retire seulement les ports 80/443 publics ; les autres ports, comme `127.0.0.1:8443`, sont gardés. `COMPOSE_FILE` est ajouté au `.env` du projet, dont une copie est gardée. Seul le service web redémarre : la base et les autres services ne sont pas touchés. Coupure de quelques secondes.
6. **Contrôle.** Chaque domaine doit répondre **le même code HTTP qu'avant**, redirections suivies. Sinon, ou en cas d'interruption (Ctrl-C, coupure SSH), **tout revient seul à l'état d'origine** et une alerte part.

Après la bascule :
- un `docker compose up -d` lancé dans le dossier du site garde la bascule. Une commande avec `-f docker-compose.yml` explicite (une CI par exemple) doit ajouter `-f docker-compose.vps-edge.yml` ;
- le certificat public est géré par Caddy, le renouvellement certbot du site ne sert plus ;
- pour journaliser l'adresse des visiteurs, ajoutez dans nginx `set_real_ip_from 172.16.0.0/12; real_ip_header X-Real-IP;`.

## Sauvegardes et alertes

- `vps sauvegarder` sauvegarde chaque conteneur PostgreSQL en service avec `pg_dumpall` compressé, contrôlé et lisible par root seulement. Il sauvegarde aussi la configuration du serveur : sites, compose, `.env` des applications. Le tout va dans `/var/backups/vps`, conservé `VPS_RETENTION_JOURS` jours (14 par défaut).
- Une plateforme qui a déjà sa propre sauvegarde (service `backup`, comme Sondaa et TaaGo) est laissée à celle-ci. `--toutes` force la sauvegarde de toutes les bases.
- `vps restaurer <conteneur> <fichier.sql.gz>` restaure une sauvegarde dans le conteneur dont elle vient. Il demande confirmation, sauvegarde d'abord l'état courant et arrête pendant l'opération les autres conteneurs du projet. Les sauvegardes sont faites avec `--clean` : la restauration remplace les données, elle ne les mélange pas.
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

Le réglage `VPS_ALERTE_URL` se met dans `/etc/vps.conf` sans guillemets ni espaces ; ce fichier est lu comme des données, jamais exécuté.

## Tests

`hebergement/tests/integration.sh` fait tourner l'outil sur un vrai Docker, à chaque modification, dans la CI. Il refuse de se lancer sur une machine qui a déjà un Caddy frontal : **ne le lancez jamais sur le serveur de production**. Le test couvre :
- un site existant qui tient les ports 80/443 ;
- un domaine non servi refusé avant toute coupure, une bascule ratée puis annulée d'elle-même, une bascule réussie qui laisse le compose du site intact ;
- une application générique ;
- un déploiement cassé, remplacé par la version précédente ;
- l'ajout et le retrait d'un site à chaud ;
- la sauvegarde PostgreSQL ;
- le tableau de bord et la surveillance.
