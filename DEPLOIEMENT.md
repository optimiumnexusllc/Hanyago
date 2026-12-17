# Déploiement automatisé de Sondaa

## ⚡ Installation tout-en-un (serveur neuf → plateforme en ligne)

Sur un serveur **Ubuntu 22.04 ou 24.04** neuf (2 Go de RAM minimum, 4 Go conseillés), en root :

```bash
curl -fsSL https://raw.githubusercontent.com/optimiumnexusllc/Sondaa/main/deploy/install.sh -o install.sh
less install.sh          # relisez toujours un script avant de le lancer en root
sudo bash install.sh     # 4 questions : domaine de l'API, domaine du back-office, e-mail HTTPS, e-mail admin
```

En une dizaine de minutes, le script fait tout, dans l'ordre :

| # | Étape | Détail |
|---|---|---|
| 1 | Paramètres | Questions à l'écran, ou variables d'environnement avec `--yes` |
| 2 | Configuration | Compose, Caddy et scripts téléchargés depuis ce dépôt (version figée par `--ref`) |
| 3 | Sécurisation | Docker, pare-feu (SSH, HTTP, HTTPS), fail2ban, SSH par clé, mises à jour de sécurité automatiques, mémoire d'échange |
| 4 | Secrets | Mot de passe de la base, clé de chiffrement des pièces, clé JWT et mot de passe admin générés ; valeurs de production sûres (aucun paiement ni appel simulé) |
| 5 | Images | Accès à `ghcr.io` : paquets publics, ou jeton `GHCR_TOKEN` |
| 6 | Déploiement | `deploy.sh` : sauvegarde, démarrage, attente de l'état sain, contrôles |
| 7 | Données | Marque Sondaa Niger, ville de Niamey, catégories, forfaits, super-administrateur |
| 8 | Déploiement continu | Clé SSH dédiée à GitHub Actions, et valeurs des secrets à copier dans `/root/sondaa-secrets-github.txt` |

À la fin, il affiche l'adresse du back-office, l'identifiant et le mot de passe du super-administrateur (**une seule fois**), puis la liste de ce qui reste à faire : DNS, SMS, paiements.

**Sans aucune question** (pour automatiser l'installation) :

```bash
sudo API_DOMAIN=api.sondaa.ne ADMIN_DOMAIN=admin.sondaa.ne ACME_EMAIL=tech@sondaa.ne \
     ADMIN_EMAIL=admin@sondaa.ne GHCR_TOKEN=ghp_xxx bash install.sh --yes --version v1.0.0 --firebase ./firebase.json
```

**Relancer le script** met à jour la configuration et la version, sans toucher aux données ni aux secrets.

**HTTPS.** Le certificat s'obtient tout seul dès que les DNS pointent vers le serveur. L'installation réussit même si ce n'est pas encore le cas : les contrôles interrogent directement les conteneurs.

**Images privées ou publiques.** Après la première exécution du workflow « Déploiement », les images `sondaa-api` et `sondaa-admin` apparaissent dans **Packages**. Rendez-les publiques (*Package settings → Change visibility*), ou fournissez à l'installateur un jeton GitHub avec le droit `read:packages`.

Une fois l'installation faite, les mises à jour suivantes passent par la chaîne GitHub décrite ci-dessous.

---

## La chaîne de livraison continue

Chaque modification suit le même chemin, sans geste manuel sur le serveur :

```mermaid
flowchart LR
  A[Push sur main] --> CI{Tests<br/>305 vérifications}
  T[Tag vX.Y.Z] --> CI
  CI -- échec --> X[⛔ Arrêt :<br/>rien n'est publié]
  CI -- succès --> IMG[Images Docker<br/>api + admin<br/>ghcr.io]
  IMG --> SCAN{Analyse de<br/>vulnérabilités}
  SCAN -- critique --> X
  SCAN -- OK --> CH{Quelle cible ?}
  CH -- main --> STG[Préproduction]
  CH -- tag --> APP[👤 Approbation] --> PRD[Production]
  STG & PRD --> D[deploy.sh sur le serveur :<br/>sauvegarde → bascule → santé → contrôles]
  D -- échec --> RB[↩️ Retour automatique<br/>à la version précédente]
  D -- succès --> OK[✅ En ligne<br/>+ note de version]
```

| Étape | Ce qui se passe | Où |
|---|---|---|
| Tests | Compilation, 305 vérifications de bout en bout sur Postgres et Redis réels, shellcheck, validation du compose | `.github/workflows/ci.yml` |
| Images | Une image API et une image back-office par version (`sha-1a2b3c4` ou `v1.4.0`), avec SBOM et provenance | `deploy.yml`, job « Images Docker » |
| Sécurité | Trivy bloque toute faille **critique** pour laquelle un correctif existe | `deploy.yml` |
| Déploiement | Configuration copiée depuis le dépôt, puis `deploy.sh` exécuté sur le serveur | `deploy/scripts/deploy.sh` |
| Contrôles | Santé de la base et de Redis, numéro de version, configuration publique, back-office relié à l'API, puis les mêmes contrôles depuis Internet | `deploy/scripts/smoke-test.sh` |
| Retour arrière | Automatique si un contrôle échoue ; manuel en une commande | `deploy/scripts/rollback.sh` |
| Surveillance | Contrôle toutes les 15 min, certificat HTTPS compris ; une panne ouvre un ticket GitHub, le retour à la normale le ferme | `.github/workflows/surveillance.yml` |
| Dépendances | Pull requests hebdomadaires de mise à jour, testées par la CI | `.github/dependabot.yml` |
| APK d'essai | Applications passager et chauffeur construites à chaque modification du code mobile, à installer directement | `.github/workflows/android.yml` |
| Compilation iOS | Apps passager et chauffeur compilées sur un Mac (Xcode 26) à chaque modification du code mobile, sans compte Apple | `.github/workflows/ios.yml` |
| Apps mobiles | AAB (Google Play) et APK signés, et apps iPhone envoyées sur TestFlight (si `IOS_ENABLED=true`), sur un tag `mobile-vX.Y.Z` | `.github/workflows/mobile.yml` |

**Une seule image pour tous les environnements.** L'adresse de l'API n'est plus figée dans le back-office au moment de la construction : elle est lue au démarrage du conteneur. L'image validée en préproduction est donc exactement celle qui part en production.

---

## Mise en place (une fois, environ 1 heure)

### 1. Les serveurs

> Le plus simple : l'**installation tout-en-un** ci-dessus prépare le serveur **et** produit les valeurs des secrets GitHub. Les étapes suivantes détaillent l'équivalent manuel.

Prévoyez deux VPS Ubuntu 22.04 ou 24.04 : préproduction (2 Go de RAM suffisent) et production (4 Go). Ensuite, sur votre poste :

```bash
# clé dédiée au déploiement automatique (sans phrase de passe : elle sera stockée dans GitHub)
ssh-keygen -t ed25519 -f ~/.ssh/sondaa_deploy -C "github-actions-sondaa" -N ""
```

Puis, sur chaque serveur, en root :

```bash
curl -fsSL https://raw.githubusercontent.com/optimiumnexusllc/Sondaa/main/deploy/scripts/bootstrap-server.sh -o bootstrap.sh
less bootstrap.sh   # relisez toujours un script avant de l'exécuter en root
sudo DEPLOY_PUBKEY="$(cat sondaa_deploy.pub)" \
     API_DOMAIN=api.sondaa.ne ADMIN_DOMAIN=admin.sondaa.ne ACME_EMAIL=tech@sondaa.ne \
     bash bootstrap.sh
```

Le script :
- installe Docker et active les mises à jour de sécurité automatiques ;
- crée l'utilisateur `deploy` ;
- n'autorise plus que les connexions SSH par clé ;
- configure le pare-feu (SSH, HTTP et HTTPS seulement) et fail2ban ;
- ajoute de la mémoire d'échange ;
- prépare `/opt/sondaa` et génère les secrets (mot de passe de la base, clé de chiffrement, clé JWT) ;
- planifie la copie des sauvegardes hors du serveur.

Il affiche ensuite les dernières actions manuelles :
1. déposer la clé Firebase ;
2. compléter `/opt/sondaa/backend.env` en vous aidant de `backend/.env.example` ;
3. faire pointer les DNS vers le serveur.

### 2. GitHub

**Settings → Environments** : créez `staging` et `production`.

| Dans chaque environnement | Valeur |
|---|---|
| Secret `SSH_HOST` | Adresse IP ou nom du serveur |
| Secret `SSH_USER` | `deploy` |
| Secret `SSH_PRIVATE_KEY` | Contenu de `~/.ssh/sondaa_deploy` (clé **privée**) |
| Secret `SSH_KNOWN_HOSTS` | Résultat de `ssh-keyscan -t ed25519 IP_DU_SERVEUR`, puis vérifiez l'empreinte |
| Variable `API_URL` | ex. `https://api.sondaa.ne` |
| Variable `ADMIN_URL` | ex. `https://admin.sondaa.ne` |

Sur `production`, cochez **Required reviewers** et ajoutez-vous : aucune mise en production sans votre approbation. Limitez aussi les déploiements aux tags `v*` (**Deployment branches and tags**).

**Settings → Secrets and variables → Actions → Variables** (au niveau du dépôt) :

| Variable | Effet |
|---|---|
| `STAGING_ENABLED` = `true` | Chaque push sur `main` part en préproduction |
| `PRODUCTION_ENABLED` = `true` | Chaque tag `vX.Y.Z` part en production, après approbation |
| `PRODUCTION_API_URL`, `PRODUCTION_ADMIN_URL` | Active la surveillance toutes les 15 minutes |

Tant qu'une cible n'est pas activée, les images sont construites et publiées, sans déploiement.

**Paquets.** Les images sont publiées sur `ghcr.io/optimiumnexusllc/sondaa-api` et `sondaa-admin`. Le serveur s'y connecte avec un jeton **éphémère**, valable le temps du déploiement : aucun mot de passe de registre n'est stocké sur le serveur.

### 3. Premier déploiement

```bash
gh workflow run deploy.yml -f environment=staging     # ou : Actions → Déploiement → Run workflow
ssh deploy@SERVEUR 'cd /opt/sondaa && docker compose exec api node dist/database/seed.js'   # crée le superadmin
```

### 4. Mise en service

```bash
ssh deploy@SERVEUR '/opt/sondaa/scripts/mise-en-service.sh'      # ou : make mise-en-service
```

Le bilan ne modifie rien. Il sépare les points **bloquants** des points **conseillés** :

| Rubrique | Contrôles |
|---|---|
| Serveur | API et base saines, DNS des deux domaines, certificat HTTPS, mode production, pas de paiement simulé, clé de chiffrement, pare-feu |
| SMS | Fournisseur choisi et clés présentes (sans eux, les codes de connexion ne partent pas) |
| Paiements | Pour **chaque** moyen activé sur une marque : connexion du back-office active, en **production** et dont le dernier test a réussi (sinon clés du fichier `.env`) ; fournisseur de secours ; paiements par code marchand en attente depuis plus d'une heure |
| Envois automatiques | Canal d'envoi de chaque moyen (Wave, versements Airtel, CinetPay Transfert), plafonds, fournisseur de recharges (Reloadly). En son absence, les envois passent par l'équipe |
| Services de proximité | Quartiers chargés, secret de la passerelle USSD/SMS, **adresses à déclarer chez l'opérateur**, code USSD affiché, données d'exemple (offres de saison, dépôts de gaz, compagnies de cars) à personnaliser |
| Continuité | Notifications push, sauvegarde de moins de 24 h, copie hors site, espace disque, appels masqués |

`--strict` renvoie une erreur s'il reste un point bloquant. Ce mode est utile dans un pipeline avant l'ouverture au public. L'installateur affiche ce bilan à la fin.

**Passerelle USSD / SMS.** Chez Africa's Talking (ou la passerelle de l'opérateur), déclarez :
- l'URL USSD `https://API/api/v1/ussd/<marque>?key=SECRET` ;
- l'URL des SMS entrants `https://API/api/v1/sms/inbound/<marque>?key=SECRET`.

Le secret (`USSD_WEBHOOK_SECRET`) est généré par l'installateur. Sans lui, la passerelle refuse tout en production.

---

## Au quotidien

| Je veux… | Commande |
|---|---|
| Mettre en préproduction | `git push` sur `main` (automatique) |
| Mettre en production | `make release VERSION=v1.4.0`, puis approuver dans GitHub (**Actions**) |
| Redéployer une ancienne version | **Actions → Déploiement → Run workflow** avec `version = v1.3.2` |
| Revenir en arrière tout de suite | `make retour-arriere SERVER=deploy@IP`. Les images sont en cache : quelques secondes |
| Lire les journaux | `make journal SERVER=deploy@IP` |
| Tout vérifier avant de pousser | `make verifier`, puis `make tests` |

### Versions

- `sha-1a2b3c4` : chaque commit de `main`, en préproduction.
- `v1.4.0` : chaque version publiée, en production. Une note de version est générée automatiquement.
- `mobile-v1.0.0` : les apps Android (Google Play) et iPhone (TestFlight). Prérequis : `mobile/README.md`, section « Essais et publication ».

L'historique des déploiements d'un serveur se trouve dans `/opt/sondaa/releases.log`, et le journal détaillé dans `/opt/sondaa/deploy.log`.

---

## Sauvegardes et retour arrière

| Sauvegarde | Quand | Conservation |
|---|---|---|
| Avant chaque déploiement (`backups/predeploy/`) | Juste avant les migrations | Les 10 dernières |
| Quotidienne (service `backup`) | Chaque nuit | 7 jours, 4 semaines, 6 mois |
| Hors serveur (`backup-offsite.sh` + rclone) | Chaque nuit à 3 h 30 | Selon votre stockage |

**Le retour arrière remet le code, pas la base.** Pour que ce soit toujours sans risque, les migrations doivent rester **compatibles avec la version précédente** :
- ajoutez des colonnes ou des tables ;
- ne supprimez ou ne renommez qu'au déploiement suivant, une fois le code qui s'en servait retiré.

Si une migration doit vraiment être annulée :

```bash
ssh deploy@IP
cd /opt/sondaa && scripts/restore.sh backups/predeploy/sondaa-…-avant-v1.4.0.dump   # demande confirmation
```

**Fichiers téléversés** (pièces d'identité chiffrées, photos, preuves de livraison) : la sauvegarde hors serveur les copie dans `backups/uploads/` avant l'envoi. Pour les restaurer :

```bash
docker compose --env-file .env cp backups/uploads/. api:/data/uploads/
```

Le stockage distant doit être chiffré (remote rclone de type `crypt`) : le script vous prévient sinon.

Testez une restauration complète sur la préproduction au moins une fois par trimestre. Une sauvegarde jamais restaurée n'est pas une sauvegarde.

---

## Interruption de service

Pendant un déploiement, l'API redémarre en **10 à 20 secondes**, le temps de remplacer le conteneur. Caddy **retient les requêtes** pendant ce temps (jusqu'à 30 s, `lb_try_duration`) au lieu de renvoyer une erreur 502 : pour l'usager, l'appli est juste un peu lente, sans message d'erreur. Les connexions temps réel se rétablissent seules. Pour descendre à zéro, il faudra plusieurs instances de l'API derrière Caddy, ce qui suppose de déplacer les minuteurs d'offres dans une file (voir « Montée en charge » dans le README).

## Passage de HanyaGo ou Sonda à Sondaa (serveur déjà installé)

Un serveur neuf s'installe directement sous le nom Sondaa. Un serveur installé sous un ancien nom (dossier `/opt/hanyago` ou `/opt/sonda`, base et utilisateur du même nom, volumes `hanyago_*` ou `sonda_*`) se bascule une fois, en root, pendant une courte interruption. Indiquez d'abord l'ancien nom :

```bash
ANCIEN=sonda   # ou hanyago
# 1. sauvegarde, puis arrêt
cd /opt/$ANCIEN
docker compose exec -T postgres pg_dump -U $ANCIEN -d $ANCIEN -Fc > /root/avant-sondaa.dump
docker compose down

# 2. dossier, variables et tâches planifiées
mv /opt/$ANCIEN /opt/sondaa && cd /opt/sondaa
sed -i 's/^${ANCIEN^^}_VERSION=/SONDAA_VERSION=/' .env
sed -i 's/${ANCIEN}-ne/sondaa-ne/g; s/${ANCIEN}/sondaa/g' backend.env      # PAYMENTS_ENV_TENANTS, etc. : relire le fichier ensuite
sed 's#/opt/$ANCIEN#/opt/sondaa#g' /etc/cron.d/$ANCIEN-backup > /etc/cron.d/sondaa-backup && rm /etc/cron.d/$ANCIEN-backup

# 3. volumes : le projet Docker s'appelle désormais « sondaa »
for v in pgdata redisdata uploads caddydata caddyconfig; do
  docker volume create sondaa_$v >/dev/null
  docker run --rm -v ${ANCIEN}_$v:/de -v sondaa_$v:/vers alpine sh -c 'cp -a /de/. /vers/'
done

# 4. base et utilisateur renommés (le mot de passe est conservé)
docker compose up -d postgres && sleep 5
docker compose exec -T postgres psql -U $ANCIEN -d postgres -c 'CREATE ROLE bascule SUPERUSER LOGIN'
docker compose exec -T postgres psql -U bascule -d postgres -c "ALTER DATABASE $ANCIEN RENAME TO sondaa" -c "ALTER ROLE $ANCIEN RENAME TO sondaa"
docker compose exec -T postgres psql -U sondaa -d sondaa -c 'DROP ROLE bascule'
```

5. Dans GitHub, mettre à jour les variables du dépôt qui portent l'ancien nom (`TENANT_SLUG` → `sondaa-ne`, `API_URL`, `ADMIN_URL` si les domaines changent).
6. Publier une nouvelle version (`make release VERSION=v…`) : les images s'appellent désormais `sondaa-api` et `sondaa-admin`. Au démarrage, les migrations `RebrandSonda` puis `RebrandSondaa` renomment la marque `hanyago-ne` ou `sonda-ne` en `sondaa-ne` (nom, nom de l'app, raison sociale), sans toucher à ce que l'exploitant a personnalisé.
7. Une fois la plateforme vérifiée (`scripts/mise-en-service.sh`), supprimer les anciens volumes : `docker volume rm ${ANCIEN}_pgdata ${ANCIEN}_redisdata ${ANCIEN}_uploads ${ANCIEN}_caddydata ${ANCIEN}_caddyconfig`.

Les apps déjà installées sous l'ancien nom continuent de fonctionner : l'API accepte encore les identifiants `hanyago-ne` et `sonda-ne` et les mène à la marque Sondaa. Les nouvelles apps ont de nouveaux identifiants Android (`ne.sondaa.*`) : sur Google Play, ce sont de nouvelles fiches.

## Proxy partagé : plusieurs plateformes sur un même serveur

> **Le plus simple : l'outil [vps](hebergement/README.md)** automatise tout ce qui suit (`vps preparer`, `vps installer sondaa`, `vps site existant <conteneur>`), avec contrôles et retour arrière automatiques. La procédure manuelle ci-dessous reste valable.

Un seul programme peut ouvrir les ports 80 et 443. Pour héberger Sondaa à côté d'autres sites (TaaGo, un autre SaaS…), on place devant eux un **Caddy frontal commun** (`/opt/edge`, sources dans `deploy/proxy-partage/`). Il obtient les certificats HTTPS de tous les domaines et envoie chaque domaine à la bonne plateforme par le réseau Docker `edge`. Sondaa n'ouvre alors aucun port et son Caddy intégré n'est pas lancé.

```
Internet ──80/443──► edge-caddy (/opt/edge)
                       ├─ api.sondaa.com, admin.sondaa.com ─► sondaa-api, sondaa-admin (réseau edge)
                       └─ site-existant.com ─────────────────► nginx du site (son propre réseau Docker)
```

### Installer Sondaa en mode partagé

```bash
sudo bash install.sh --proxy-partage
```

Le mode est choisi d'office quand les ports 80/443 sont déjà pris par un autre programme. Le script :
- écrit `PROXY_PARTAGE=oui` et `COMPOSE_FILE=docker-compose.yml:docker-compose.proxy-partage.yml` dans `/opt/sondaa/.env`, si bien que toutes les commandes `docker compose --env-file .env …` du dossier suivent ce mode ;
- prépare `/opt/edge`, crée le réseau `edge` et y installe le site `sondaa.caddy` (domaines de l'API et de la console) ;
- démarre le Caddy frontal si les ports 80/443 sont libres. Sinon, Sondaa est installé mais pas encore joignable de l'extérieur : faites passer le site existant derrière le Caddy frontal (section suivante) ;
- ne change pas le fuseau horaire du serveur : les tâches planifiées des autres sites en dépendent.

Commandes du Caddy frontal (`sudo bash /opt/edge/edge.sh …`) :

| Commande | Effet |
|---|---|
| `etat` | sites installés, réseaux, état du conteneur, qui tient les ports 80/443 |
| `site <fichier>.caddy` | ajoute ou remplace un site ; la configuration est vérifiée avant, l'ancienne est gardée en cas d'erreur, rechargement sans coupure |
| `reseau <réseau>` | relie le Caddy frontal au réseau Docker d'un site existant |
| `demarrer` | démarre le Caddy frontal, seulement si les ports 80/443 sont libres |
| `verifier` · `recharger` | contrôle de la configuration · rechargement sans coupure |

Les en-têtes de sécurité de Sondaa vivent alors dans `/opt/edge/sites/sondaa.caddy` : un changement de `deploy/Caddyfile` se reporte dans ce fichier.

### Faire passer un site existant derrière le Caddy frontal

Cas type : un site servi par son propre nginx en conteneur, qui tient les ports 80/443 avec un certificat certbot. Sa configuration nginx ne change pas : Caddy lui transmet le trafic en HTTPS sur le réseau Docker du site. Coupure attendue : moins d'une minute, à faire en heure creuse.

1. **Préparer, sans coupure.** Relevez le réseau et le conteneur du site (`docker network ls`, `docker ps`), puis :
   ```bash
   sudo bash /opt/edge/edge.sh reseau <reseau_du_site>
   sed 's/exemple_nginx/<conteneur_nginx>/; s/exemple.com/<domaine>/g' /opt/edge/modeles/site-existant-https.caddy > /tmp/<site>.caddy
   sudo bash /opt/edge/edge.sh site /tmp/<site>.caddy
   ```
2. **Sauvegarder la configuration du site** : `cp <dossier_du_site>/docker-compose.yml <dossier_du_site>/docker-compose.yml.avant-edge`.
3. **Bascule.** Dans le `docker-compose.yml` du site, retirez le bloc `ports` (`80:80`, `443:443`) du nginx, puis enchaînez :
   ```bash
   cd <dossier_du_site> && docker compose up -d nginx && sudo bash /opt/edge/edge.sh demarrer
   ```
4. **Vérifier** : `curl -sI https://<domaine> | head -n 1` doit répondre `200` (ou la redirection habituelle du site), de même pour `https://api.sondaa.com/health`.
5. **Retour arrière** si quelque chose ne va pas :
   ```bash
   cd /opt/edge && docker compose down
   cd <dossier_du_site> && cp docker-compose.yml.avant-edge docker-compose.yml && docker compose up -d nginx
   ```

Après la bascule :
- le certificat public du site est géré par Caddy ; le renouvellement certbot du site ne sert plus et peut être retiré de sa crontab ;
- le nginx du site voit l'adresse de Caddy : pour journaliser l'adresse des visiteurs, ajoutez dans son bloc `server` `set_real_ip_from 172.16.0.0/12;` et `real_ip_header X-Real-IP;` ;
- si le site est redéployé par son propre outil, vérifiez que celui-ci ne remet pas les `ports` 80/443.

## Ce qui a été vérifié, et ce qui reste à valider

- **Vérifié ici :**
  - les workflows (actionlint) et les scripts (shellcheck) ;
  - le compose de production (`docker compose config`) ;
  - la configuration du back-office au démarrage ;
  - le numéro de version exposé par l'API ;
  - une répétition du script de déploiement, avec Docker simulé : déploiement réussi, échec suivi d'un retour automatique, retour manuel, version invalide refusée, verrou contre deux déploiements simultanés.
- **À valider au premier passage réel :**
  - la construction des images sur GitHub (le registre Docker n'était pas joignable depuis l'environnement de préparation) ;
  - le premier déploiement sur un vrai serveur ;
  - la construction des apps mobiles, qui suppose d'avoir généré et versionné les dossiers `android/`.
