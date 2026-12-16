# Historique des versions de Sondaa

Les versions les plus récentes en premier. Les chiffres de tests sont ceux obtenus à la date de chaque version.

<details open>
<summary><b>Restauration et vitrine des commerces (décembre 2026)</b></summary>

| Domaine | Changement |
|---|---|
| App client | Tuiles **Repas** et **Boutiques** à l'accueil ; vitrine (ouverts et proches d'abord, recherche par plat, spécialités), menu par rubriques, options obligatoires et suppléments, panier, total avant commande, *Mes commandes* avec suivi de la livraison |
| Commerce | *Mon compte > Mon commerce* : commandes à accepter en 8 minutes avec le temps de préparation, refus motivé, « C'est prêt », « Fermé maintenant », menu (prix, options, stock, épuisé), horaires et commande minimum |
| Livraison | La course part 8 minutes avant la fin de la préparation, au nom du client ; marchandise encaissée par le paiement à la livraison et créditée au commerce, frais déduits ; 6 essais sans livreur puis relance par le commerce |
| Partenaires | Candidatures « Restaurant » et « Boutique » (emplacement obligatoire) : fiche en brouillon à la validation, activée par l'équipe |
| Console | Page *Restaurants & boutiques* : création avec le numéro du propriétaire, menus, activation, suspension, suivi des commandes ; options *Restauration* et *Vitrine des boutiques* par marque |
| Sécurité | Prix recalculés par le serveur, une seule course par commande (réservation en base), pas de « passager absent » ni d'attente payante sur les courses de commerce, code de retrait au comptoir, commandes limitées par compte, SMS au commerce limités, états changés sous condition, stock décompté sous condition, numéro et position exacte du client jamais montrés au commerce, cloisonnement des marques |
| Tests | 659 vérifications de bout en bout (+80 : `e2e-shops.js`), 49 tests unitaires (horaires et options) |

</details>

<details>
<summary><b>vps : hébergement multi-SaaS industrialisé (décembre 2026)</b></summary>

| Domaine | Changement |
|---|---|
| Outil | `hebergement/vps`, installé en une commande : préparation du serveur, Caddy frontal, recettes `sondaa` et `taago`, toute application Docker Compose |
| Site existant | `vps site existant <conteneur>` : bascule derrière le Caddy frontal sans modifier le compose du site, détection automatique (fichiers compose, réseau, domaines), même réponse HTTP exigée avant et après, retour à l'état d'origine en cas d'échec ou d'interruption |
| Déploiement | `vps app deployer` : la version précédente est épinglée, un conteneur qui boucle ou reste malade déclenche le retour à cette version |
| Exploitation | `vps etat` (domaines, certificats, conteneurs, sauvegardes), sauvegardes PostgreSQL et configuration chaque nuit, surveillance toutes les 15 minutes avec alertes webhook |
| CI | Test d'intégration sur un vrai Docker : 11 vérifications (domaine non servi refusé, bascule ratée puis annulée, bascule réussie sans toucher au compose du site, application, déploiement cassé, sites à chaud, sauvegardes, surveillance) |

</details>

<details>
<summary><b>Proxy partagé : plusieurs plateformes sur un serveur (décembre 2026)</b></summary>

| Domaine | Changement |
|---|---|
| Déploiement | `install.sh --proxy-partage` : Sondaa n'ouvre aucun port et passe par un Caddy frontal commun (`/opt/edge`), choisi d'office si 80/443 sont déjà pris |
| Caddy frontal | `deploy/proxy-partage/edge.sh` : sites ajoutés avec vérification et rechargement sans coupure, réseaux des sites existants, démarrage seulement ports libres |
| Site existant | Procédure et modèle pour faire passer un nginx qui tient 80/443 derrière le Caddy frontal, avec retour arrière |
| Serveur | SSH par clé enfin effectif sur Ubuntu (fichier `00-sondaa.conf`, lu avant `50-cloud-init.conf`) ; fuseau horaire d'un serveur partagé laissé tel quel |
| CI | Fichiers du mode partagé validés (compose et configuration Caddy) |

</details>

<details>
<summary><b>Sondaa : le nom définitif (décembre 2026)</b></summary>

| Domaine | Changement |
|---|---|
| Nom | Sonda devient **Sondaa** partout : API, back-office, apps, déploiement, CI, documentation. Marque par défaut `sondaa-ne`, apps `ne.sondaa.*`, paquet Flutter `sondaa_core` |
| Identité | Logotype « sondaa » : le dégradé couvre les cinq premières lettres, le second « a » vert marque la destination ; symbole inchangé ; image de partage, bannière et planche d'identité refaites |
| Installations existantes | Migration `RebrandSondaa` (réversible), anciens identifiants `hanyago-ne` et `sonda-ne` acceptés par l'API, bascule d'un serveur décrite dans [DEPLOIEMENT.md](DEPLOIEMENT.md) |
| Captures | Toutes les captures refaites, dont deux nouvelles : prospects partenaires et offres de location-vente |
| Tests | **579 vérifications** de bout en bout et 40 tests unitaires |

</details>

<details>
<summary><b>Outils pour intégrer les partenaires (décembre 2026)</b></summary>

| Domaine | Changement |
|---|---|
| Parcs | Code d'invitation de 6 caractères envoyé au gérant à la validation ; le chauffeur rejoint son parc seul depuis l'app (5 essais par heure, un parc à la fois) ; code renouvelable, chauffeur retirable par le gérant |
| Prospects | Nouvelle page « Prospects partenaires » : import d'une liste, étapes du démarchage, invitation SMS vers « Devenir partenaire », STOP respecté, rattachement automatique à la candidature |
| Validation | Ligne de car (opérateur) et produit du catalogue (vendeur) créés en brouillon inactif ; une société de transport reçoit un parc avec code |
| Véhicules | Nouveau partenaire « vendeur de véhicules » : offres de location-vente dans l'app, demandes des chauffeurs, contrat créé par l'équipe aux montants de l'offre |
| Données | Migration `PartnerTools` (ajouts seulement) ; lien de l'app client (`passengerAppUrl`) dans la marque |
| Tests | Nouvelle suite `e2e-partner-tools` (70 vérifications) et 2 cas de cloisonnement dans l'audit : **578 vérifications** de bout en bout et 40 tests unitaires |

</details>

<details>
<summary><b>Sonda : nouveau nom et nouvelle identité (décembre 2026)</b></summary>

| Domaine | Changement |
|---|---|
| Nom | HanyaGo devient **Sonda** partout : API, back-office, apps, déploiement, CI, documentation. Marque par défaut `sonda-ne`, apps `ne.sonda.*`, paquet Flutter `sonda_core` |
| Identité | Symbole S tracé comme une route qui serpente vers le soleil, logotype « sonda » ; icônes, favicons, images de partage et animation de démarrage des apps redessinés |
| Installations existantes | Migration `RebrandSonda` (réversible), ancien identifiant `hanyago-ne` encore accepté par l'API, procédure de bascule d'un serveur dans [DEPLOIEMENT.md](DEPLOIEMENT.md) |
| Captures | Back-office, apps, pages publiques et maquettes téléphone refaites sous le nom Sonda |

</details>

<details>
<summary><b>Apps mobiles : charte claire, un compte client et chauffeur (décembre 2026)</b></summary>

| Domaine | Changement |
|---|---|
| Charte | Fonds clairs, texte foncé, accents de la marque assombris pour rester lisibles sur blanc, carte en couleurs (CARTO Voyager) |
| Comptes | Un même numéro sert dans l'app client et l'app chauffeur ; un chauffeur ne reçoit jamais sa propre course |
| Écrans | Accueil façon super-app, « Mon compte », « Travaillez comme chauffeur », bandeau du chauffeur (priorité, gains, courses) |
| Fiabilité du client | Au-delà de 25 % d'annulations après acceptation, la recherche démarre 8 secondes plus tard |

</details>

<details>
<summary><b>Recherche de chauffeurs et parcours de course (décembre 2026)</b></summary>

| Domaine | Changement |
|---|---|
| Classement | Temps pour rejoindre le client et points de priorité du chauffeur |
| Commandes en chaîne | Course suivante proposée avant la fin de la course en cours (scripts Redis atomiques) |
| Attente | Minutes gratuites puis attente facturée, seulement si le chauffeur est arrivé à moins de 500 m |
| Passager | Voitures libres autour, « voiture à N min », annulation gratuite si le chauffeur a plus de 3 min de retard, destinations proposées |

</details>

<details>
<summary><b>Inscriptions, partenaires et webhooks (décembre 2026)</b></summary>

| Domaine | Changement |
|---|---|
| Dossier chauffeur | Liste de contrôle « Mon dossier », validation refusée tant qu'une pièce manque (`strictOnboarding`), refus motivés |
| Partenaires | Candidatures depuis l'app, décision dans la console, espace « Mon parc » |
| Webhooks sortants | Envois signés HMAC vers une adresse https publique, retentés puis mis en pause après 20 échecs |

</details>

<details>
<summary><b>Niger : motos pour les colis, 100 % mobile money (décembre 2026)</b></summary>

| Domaine | Changement |
|---|---|
| Motos | La moto ne propose plus de course de passager : colis uniquement (USSD, SMS, application, convois). Pas de moto vers une ville où elle est interdite (Dosso) |
| Paiements | MyNita et Amanata ajoutés et activés ; Coris Money et Al Izza prêts (code marchand, activés une fois les numéros saisis) ; espèces désactivées par défaut au Niger ; « Payer en espèces » refusé au livreur quand la marque ne les accepte pas |
| Colis | Paiement par le destinataire, par lien signé ; séquestre jusqu'à la remise ; remise bloquée tant que le colis n'est pas payé ; renvoi du lien par le livreur |
| Courses | Paiement refusé : le passager relance avec le même portefeuille ou un autre (`POST /rides/:id/pay`) ; plus de repli en espèces au Niger |
| Paiements, suite | Demande annulée chez nous mais validée ensuite chez l'opérateur, ou second paiement d'une course déjà réglée : « à vérifier », remboursement signalé à l'équipe ; une relance à la fois ; recherche de chauffeur élargie quand personne ne passe les filtres |
| Sans smartphone | USSD « Commander un taxi » et « Payer avec » ; SMS avec le portefeuille en dernier mot |
| Connexion | Code par WhatsApp (API WhatsApp Cloud) quand l'app le demande, repli automatique par SMS ; SMS par défaut |
| Zones | Kollo, Kouré, Karma, Balleyara, Dosso |

</details>

<details>
<summary><b>Quatrième audit : sécurité, argent et apps mobiles (décembre 2026)</b></summary>

Revue complète (sécurité, logique, architecture, interfaces, preuves de test, conformité), puis corrections dans les deux plateformes.

| Domaine | Correction |
|---|---|
| Argent | La tontine ne verse plus que les cotisations réellement prélevées ; retraits, avances, achats de forfaits et cagnottes verrouillés contre les demandes simultanées ; exposition du paiement à la livraison plafonnée par chauffeur |
| Paiements | Un succès d'agrégateur n'est crédité qu'avec le montant complet, sinon il passe « À vérifier » ; un envoi d'argent à la réponse ambiguë reste « en cours » et n'est jamais renvoyé ; adresses d'API limitées aux domaines officiels |
| Marques | Un administrateur ne voit et ne modifie que sa marque ; moyens de paiement et commission réservés au super-administrateur ; crédit manuel plafonné |
| Back-office | Double authentification imposée dès la connexion, journal d'audit de toutes les modifications (secrets masqués), liens piégés neutralisés |
| Comptes | Codes de démarrage et de livraison bloqués après 5 erreurs, limites des codes SMS atomiques, verrouillage de connexion par adresse IP |
| Données personnelles | Notifications sans nom, prénom d'enfant, numéro ni ville ; historiques sans codes ni numéros |
| Production | L'API refuse de démarrer avec un secret faible, le simulateur de paiement actif ou un CORS ouvert ; fichiers téléversés inclus dans la sauvegarde hors serveur |
| Apps mobiles | Jetons de session chiffrés (Keystore, Trousseau), sauvegarde Android et trafic HTTP en clair désactivés, publication refusée sans API en https, premiers tests Flutter |

`npm run test:e2e` : 18 tests unitaires et **378 vérifications** de bout en bout, dont 29 dédiées à l'audit ; 16 tests Flutter en CI.

</details>

<details>
<summary><b>Version 6 : sécurité avancée (troisième audit)</b></summary>

| Domaine | Correction |
|---|---|
| Notifications | Plus aucune adresse, aucun nom, aucun code ni contenu de message dans les notifications (écran verrouillé, serveurs Google/Apple). Filtre central des données jointes |
| Clé Firebase | Secret Docker plutôt que variable d'environnement, rôle minimal, rotation tous les 90 jours (`SECURITY.md`) |
| Vol de session | Jetons de renouvellement à usage unique. Un jeton volé puis rejoué coupe toutes les sessions du compte |
| Back-office | Double authentification par application (TOTP, QR code), anti-rejeu des codes, secret chiffré en base ; activation imposable (`ADMIN_2FA_REQUIRED`) |
| Données sensibles | Pièces d'identité et permis chiffrés sur le disque (AES-256-GCM) : un vol du disque ou d'une sauvegarde ne les expose pas |
| Multi-serveurs | Limitation de débit stockée dans Redis : les limites restent globales avec plusieurs instances et survivent aux redémarrages |
| Serveur web | En-têtes de sécurité stricts sur le back-office (CSP, anti-clickjacking, permissions) |
| Mobile | Réessais automatiques des lectures sur réseau instable, jamais des actions qui changent l'état d'une course ou d'un paiement |

`npm run test:e2e` lance cinq suites : 22 + 30 + 14 + 17 + 21 = **104 vérifications**.

</details>

<details>
<summary><b>Version 5 : anti-fraude et terrain (second audit)</b></summary>

| Domaine | Correction |
|---|---|
| Fraude SMS | Seuls les numéros du pays de la marque sont acceptés, avec la longueur nationale vérifiée (ex. 8 chiffres au Niger) : plus de « pompage » de SMS vers des numéros étrangers surtaxés |
| Fraude course | Terminer une course sur place juste après le départ est refusé. Une fin anticipée loin de la destination est facturée au trajet réel et signalée au support |
| Faux GPS | Points à plus de 150 km/h ignorés et comptés. Filtre auto-correcteur : un premier relevé GPS aberrant (fréquent au démarrage sur les téléphones d'entrée de gamme) ne bloque plus le suivi |
| Argent | Un chauffeur sous le solde minimum ne reçoit plus d'offres (prévenu par notification) ; un code promo n'est consommé qu'à la fin d'une course |
| Sécurité | Verrouillage du back-office après 5 échecs (15 min) ; webhook Wave refusé s'il a plus de 5 min (anti-rejeu) |
| Notifications push | Firebase Cloud Messaging (API v1, signature locale RS256) : offres app fermée, messages, solde bas. Les jetons d'apps désinstallées sont purgés |
| Temps réel mobile | Reconnexion avec jeton renouvelé (auparavant, le temps réel mourait au bout de 15 min), reconnexion au retour au premier plan, renouvellement unique |
| GPS chauffeur | Suivi en arrière-plan : service de premier plan Android, mode arrière-plan iOS |
| Recherches | Une recherche de plus de 10 min expire proprement (le passager est prévenu) au lieu d'être relancée |
| Exploitation | Revenus et tableau de bord à l'heure locale du pays ; purge horaire des codes SMS et des vieux messages ; sauvegardes quotidiennes de la base (7 jours, 4 semaines, 6 mois) |
| Support | Courses suspectes signalées en direct, filtre « À vérifier » et détail des signaux dans la fiche course |

La suite `e2e-fraud.js` démarre un faux serveur Firebase local pour prouver que les notifications partent réellement, correctement signées.

</details>

<details>
<summary><b>Version 4 : robustesse (premier audit)</b></summary>

Un audit complet a relevé 14 faiblesses. Chacune est corrigée et couverte par un test de non-régression (`test/e2e-hardening.js`).

| Domaine | Correction |
|---|---|
| Sécurité | Suivi GPS en direct réservé au passager, au chauffeur et au support de la marque (auparavant, tout utilisateur connecté pouvait suivre n'importe quelle course) |
| Sécurité | Sessions révocables : déconnexion de tous les appareils, coupure immédiate d'un compte bloqué (auparavant, l'accès durait jusqu'à 60 jours) |
| Sécurité | Webhook Orange Money vérifié par son jeton secret ; devise contrôlée chez CinetPay |
| Sécurité | Codes SMS limités **par numéro** (1 toutes les 45 s, 5 par heure) au lieu d'une limite par adresse IP, qui aurait bloqué les clients partageant une IP opérateur (CGNAT) |
| Conformité | Suppression de compte dans les apps (exigence Apple et Google, protection des données) : données personnelles effacées, documents supprimés, historique anonymisé |
| Fiabilité | Reprise automatique des recherches de chauffeur après un redémarrage du serveur |
| Fiabilité | Rapprochement des paiements : revérification toutes les 2 min si un webhook se perd, échec après 24 h |
| Fiabilité | Chauffeurs « fantômes » (GPS muet depuis 10 min) mis hors ligne, jamais pendant une course |
| Fiabilité | Désistement d'un chauffeur : la course repart en recherche sans lui, le désistement est compté |
| Échelle | Temps réel partagé entre plusieurs instances (adaptateur Redis de Socket.IO) |
| Performance | Carte en direct sans la commande `KEYS` ; tableau de bord calculé en SQL ; 5 index ajoutés |
| Exploitation | Sonde de disponibilité `/health/ready` (base et Redis), identifiant par requête, journal des erreurs |
| Qualité | Pipeline d'intégration continue (`.github/workflows/ci.yml`) : compilation, tests unitaires, 378 vérifications de bout en bout, analyse Flutter |

La suite `e2e-hardening.js` redémarre l'API pour prouver la reprise.

</details>

<details>
<summary><b>Version 3 : identité visuelle et interfaces animées</b></summary>

- **Charte graphique** : `brand/`. Elle contient le logo (symbole, logotype clair et sombre, variante chauffeur, version monochrome), les favicons, les icônes des stores et PWA, l'icône adaptative Android, l'icône de notification, l'écran de démarrage et l'image de partage. Les fichiers sources sont en SVG ; les PNG en sont tous générés.
- **Back-office** : thème Nuit futuriste (thème Jour disponible), fond « aurore » animé, cartes en verre dépoli, indicateurs animés avec mini-courbes, graphique lissé animé, carte de nuit où les véhicules pulsent et glissent, transitions de page, chargements « shimmer », icônes maison.
- **Apps mobiles** : écran de démarrage animé (le symbole se trace), connexion sur fond animé, boutons en dégradé avec reflet, radar de recherche, marqueurs pulsés, cartes de nuit, panneaux qui glissent et s'enchaînent. Les icônes et l'écran de démarrage natifs se génèrent avec `dart run flutter_launcher_icons` et `dart run flutter_native_splash:create`.
- **Pages publiques** : page de suivi `/t/<code>` (carte de nuit, progression animée, chauffeur et plaque) et page de retour de paiement animée.
- **Démo** : `npm run seed:demo` charge 24 chauffeurs en ligne et 14 jours d’activité, pour les présentations ; `npm run seed:demo -- --clear` retire tout.
- **Démo des services de proximité** : `npm run demo:services`, API lancée avec `OTP_DEV_FIXED_CODE=123456 PAYMENTS_MOCK=true AUTO_PAYOUT_MAX=30000`, **avant** `seed:demo`. Le script crée une boutique WhatsApp et ses commandes, des livraisons payées à la livraison et des reversements dans tous les états, le gaz livré, un colis en point relais, Tabaski et un convoi. Il ajoute le transport scolaire, les cars et les colis par car, la bourse de fret avec un camion suivi hors réseau (Cotonou–Niamey), une tontine, la location-vente et les récompenses. Ce sont les données des captures du README.
- Ne jamais utiliser ces démos en production : les chauffeurs fictifs captent les vraies demandes.

</details>

<details>
<summary><b>Version 2 : fonctionnalités inspirées des meilleures plateformes</b></summary>

Toutes ces options s'activent ou se désactivent marque par marque (Back-office → Marques → Fonctionnalités).

| Fonctionnalité | Ce qu'elle apporte | Inspirée de |
|---|---|---|
| **Proposer mon prix** | Le passager propose un prix (minimum 70 % du prix conseillé, réglable). Plusieurs chauffeurs proches reçoivent la demande en même temps et acceptent ou font une contre-offre (+200, +500). Le passager compare prix, note, véhicule et temps d'arrivée, puis choisit. Il peut augmenter son offre. | Modèle de négociation popularisé par inDrive, très adopté en Afrique |
| **Forfaits chauffeur sans commission** | Journée, semaine ou mois payés depuis le portefeuille : le chauffeur garde 100 % de ses courses. La commission reste l'option par défaut. | Plateformes africaines à abonnement (Kenya, Ghana, Afrique du Sud) |
| **Envoi de colis** | Destinataire prévenu par SMS avec lien de suivi et code de remise. Le livreur ne peut clôturer qu'avec ce code. | Livraison intégrée des super-apps (Gozem, Bolt, Yango) |
| **Réservation à l'avance** | De 20 min à 7 jours. La recherche démarre seule 15 min avant. | Uber, Bolt |
| **Arrêts intermédiaires** | Jusqu'à 2 arrêts, inclus dans le devis (3 min d'attente comptées par arrêt). | Uber |
| **Commander pour un proche** | Le proche reçoit par SMS le chauffeur, le véhicule, le code de démarrage et le suivi. | Uber, Bolt |
| **Lieux favoris** | Maison, Travail et lieux personnels en un clic. | Toutes les grandes apps |
| **Pourboire** | En espèces ou en ligne, reversé à 100 % au chauffeur. | Uber, Bolt |
| **Parrainage** | Code personnel. Le parrain passager reçoit un crédit déduit automatiquement de sa course suivante ; le parrain chauffeur reçoit une prime quand son filleul atteint N courses. | Toutes les grandes apps |
| **Messagerie intégrée** | Échanges passager ↔ chauffeur en direct, avec réponses rapides. | Uber, Bolt, inDrive |
| **Objectifs chauffeurs** | « 30 courses en 7 jours = 5 000 FCFA » : progression visible, prime versée automatiquement une seule fois. | Programmes de primes d'Uber et Bolt |
| **Filtre destination** | Le chauffeur indique où il va (2 fois par jour, pendant 4 h) et ne reçoit que les courses qui l'en rapprochent. | Mode destination d'Uber |
| **Détection d'arrêt anormal** | Véhicule immobile plus de 8 min pendant une course : « Tout va bien ? » envoyé au passager et au chauffeur, alerte au support. | RideCheck d'Uber |

Le planificateur (réservations, rediffusion des demandes, détection d'arrêt) est protégé par un verrou Redis : une seule instance de l'API l'exécute.

</details>
