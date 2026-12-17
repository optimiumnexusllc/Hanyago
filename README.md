<p align="center">
  <img src="docs/images/banniere.png" alt="Sondaa : la route, simplement. Partout au Niger." width="100%"/>
</p>

<h1 align="center">Sondaa</h1>

<p align="center"><b>La route, simplement. Partout au Niger.</b><br/>
Courses, colis, déménagement, cars, fret, commerce WhatsApp et commande sans Internet, payés par mobile money.<br/>
Une API, un back-office, une app client et une app chauffeur, en marque blanche pour l'Afrique de l'Ouest.</p>

<p align="center">
  <img alt="NestJS" src="https://img.shields.io/badge/API-NestJS%2010-E0234E?logo=nestjs&logoColor=white"/>
  <img alt="React" src="https://img.shields.io/badge/Back--office-React%2018-61DAFB?logo=react&logoColor=black"/>
  <img alt="Flutter" src="https://img.shields.io/badge/Apps-Flutter-02569B?logo=flutter&logoColor=white"/>
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white"/>
  <img alt="Redis" src="https://img.shields.io/badge/Redis-temps%20r%C3%A9el-DC382D?logo=redis&logoColor=white"/>
  <a href="https://github.com/optimiumnexusllc/Sondaa/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/optimiumnexusllc/Sondaa/actions/workflows/ci.yml/badge.svg?event=pull_request"/></a>
  <a href="https://github.com/optimiumnexusllc/Sondaa/actions/workflows/deploy.yml"><img alt="Déploiement" src="https://github.com/optimiumnexusllc/Sondaa/actions/workflows/deploy.yml/badge.svg"/></a>
  <a href="https://github.com/optimiumnexusllc/Sondaa/actions/workflows/android.yml"><img alt="Android" src="https://github.com/optimiumnexusllc/Sondaa/actions/workflows/android.yml/badge.svg"/></a>
  <a href="https://github.com/optimiumnexusllc/Sondaa/actions/workflows/ios.yml"><img alt="iOS" src="https://github.com/optimiumnexusllc/Sondaa/actions/workflows/ios.yml/badge.svg"/></a>
  <img alt="Tests" src="https://img.shields.io/badge/tests%20e2e-746%20r%C3%A9ussis-2EA44F"/>
  <img alt="Installation" src="https://img.shields.io/badge/installation-1%20commande-FF8A1F"/>
  <img alt="Pays" src="https://img.shields.io/badge/lancement-Niger-F59E0B"/>
</p>

<p align="center">
  <a href="#-aperçu">Aperçu</a> ·
  <a href="#-fonctionnalités">Fonctionnalités</a> ·
  <a href="#paiement-mobile-money">Paiements</a> ·
  <a href="#restauration-et-vitrine-des-commerces">Repas et boutiques</a> ·
  <a href="#services-de-proximité">Services de proximité</a> ·
  <a href="#-architecture">Architecture</a> ·
  <a href="#-démarrage-local">Démarrage</a> ·
  <a href="#-mise-en-production">Production</a> ·
  <a href="#-tests">Tests</a> ·
  <a href="CHANGELOG.md">Historique</a> ·
  <a href="DEPLOIEMENT.md">Déploiement</a> ·
  <a href="SECURITY.md">Sécurité</a>
</p>

---

## Pourquoi Sondaa

À Niamey, la plupart des gens paient par mobile money, beaucoup de téléphones n'ont pas Internet, les boutiques vendent sur WhatsApp et la moto transporte des colis, pas des passagers. Sondaa part de ces réalités :

- **on commande comme on peut** : app, lien WhatsApp, USSD ou SMS, en français, haoussa ou zarma ;
- **on paie comme on paie déjà** : les huit portefeuilles mobiles du Niger, sans espèces par défaut, et le destinataire d'un colis paie lui-même avant la remise ;
- **le chauffeur gagne sa vie** : priorité gagnée par la qualité, forfaits sans commission, tontine, location-vente, retraits automatiques ;
- **l'équipe pilote tout depuis le back-office**, sans toucher au serveur, et n'intervient que sur les exceptions.

## ✨ En bref

- 💳 **100 % mobile money** : **tous les portefeuilles du Niger** : Airtel Money, Moov Money (Flooz), Zamani Cash (ex-Orange Money), **MyNita**, **Amanata**, Wave, Coris Money, Al Izza. Aucune course en espèces par défaut. Airtel en direct, les autres via iPayMoney ou Moneroo, ou par code marchand ; fournisseur de **secours automatique**, identifiants **chiffrés**, tout se règle dans le back-office ([détails](#paiement-mobile-money-en-ligne)).
- 📦 **Colis payé par le destinataire** : le destinataire reçoit un lien par SMS et paie par mobile money avant la remise. Le livreur ne transporte jamais d'argent ; l'argent reste en séquestre et le commerçant est crédité à la remise du colis ([détails](#paiement-à-la-livraison-contre-remboursement)).
- 🏍️ **Tous les véhicules, dans le respect de la loi** : la **moto livre uniquement des colis**, jamais de passager (les kabou-kabou sont interdits à Niamey), et n'est jamais envoyée vers Dosso, où les motos sont interdites. Le reste : tricycles (colis et déménagement), voitures éco et confort, camionnettes, camions de déménagement, porteurs 10 t et semi-remorques 30 t.
- 🗺️ **Au-delà de Niamey** : Kollo, Kouré, Karma, Balleyara et Dosso, avec leurs propres tarifs.
- 📦 **Quatre services** : courses, **livraison de colis**, **déménagement** (déménageurs, étages, assurance) et **fret** (poids, volume, réservation jusqu'à 30 jours, axes Niamey–Maradi–Zinder et corridors vers les ports), avec photo du chargement et code de livraison.
- 🤝 **Prix fixe ou négocié** : le passager propose son prix, les chauffeurs font une offre.
- 🛡️ **Confiance** : appels masqués, selfie du chauffeur avant service, permis vérifiés, bouton SOS, suivi partagé.
- 🔒 **Sécurité auditée** : cloisonnement strict entre marques, double authentification imposée au back-office, journal d'audit, webhooks de paiement vérifiés au montant près, jetons chiffrés dans les apps ([historique](CHANGELOG.md)).
- ⚖️ **Équité** : forfaits sans commission, « passager absent » sans pénalité, contestations traitées par l'équipe.
- 🏷️ **Marque blanche** : plusieurs pays et plusieurs marques sur un seul serveur, réglés depuis le back-office.
- 📟 **Sans smartphone ni Internet** : commande par **USSD** et par **SMS** (« TAXI Plateau > Harobanda NITA », « COLIS … > … 90123456 »), avec **choix du mobile money**, menus en français, haoussa et zarma. Code de connexion par SMS, ou par **WhatsApp** quand l'app le demande.
- 🍲 **Repas et boutiques livrés** : vitrine des restaurants et boutiques du quartier dans l'app, menus avec options (taille, suppléments), le restaurant accepte avec son temps de préparation et le livreur arrive quand le plat est prêt ; marchandise payée à la livraison et créditée au commerce ([détails](#restauration-et-vitrine-des-commerces)).
- 🛍️ **Commerce WhatsApp** : un lien de vente à partager, le client commande sans application et paie à la livraison ; avance de trésorerie au commerçant.
- 🚌 **Cars et places** : billets Niamey–Zinder, Maradi, Tahoua, Dosso ; places de **taxi collectif** ; **colis par car** avec retrait en gare.
- 🚛 **Bourse de fret** : corridors Cotonou–Niamey, Lomé–Niamey, Niamey–Agadez ; **retour à vide** ; suivi des camions même **sans réseau**.
- 🏫 **Vie de famille** : transport scolaire (parents prévenus à chaque montée), **gaz et eau livrés**, convois de mariage, moutons de Tabaski.
- 🤲 **Chauffeurs associés** : tontine numérique, location-vente de motos, partage des bénéfices ; récompenses clients en crédit Airtel ou Moov.
- 💸 **Argent envoyé tout seul** : reversements aux commerçants, retraits des chauffeurs et récompenses partent automatiquement, avec plafonds et vérification auprès des opérateurs.
- 🗣️ **Langues** : français et anglais dans les apps ; haoussa et zarma pour l'USSD et l'essentiel des écrans.
- 🚀 **Industrialisé** : installation en une commande, livraison continue testée, retour arrière automatique, surveillance.
- 📶 **Réseau faible** : reconnexion automatique, positions GPS filtrées, polices et logos embarqués dans l'app.

## 📸 Aperçu

<sub>Captures prises du 15 au 17 décembre 2026 sur la version actuelle, avec les données de démonstration (voir [Données de démonstration](#données-de-démonstration)).</sub>

<p align="center"><img src="docs/images/admin-tableau-de-bord.png" alt="Tableau de bord" width="100%"/></p>
<p align="center"><i>Tableau de bord en temps réel : courses, volume d'affaires, commission, chauffeurs en ligne, activité sur 14 jours.</i></p>

### Le site sondaa.com

<table>
<tr>
<td width="50%"><img src="docs/images/site-vitrine-accueil.jpg" alt="Accueil du site"/><br/><sub><b>Accueil</b> : sur le plan de Niamey, la moto, le taxi et le tricycle se relaient sur le trajet commandé pendant qu'un camion et une camionnette circulent.</sub></td>
<td width="50%"><img src="docs/images/site-vitrine-vehicules.jpg" alt="Véhicules et services"/><br/><sub><b>Véhicules et services</b> : moto, tricycle, taxi, voiture confort, camionnette et camion défilent ; chaque service a son illustration animée.</sub></td>
</tr>
</table>

### Les apps client et chauffeur

Charte claire, lisible en plein soleil ; seul l'écran de démarrage reste foncé, pour le symbole.

<table>
<tr>
<td width="20%" align="center"><img src="docs/images/app-client-demarrage.jpg" alt="Démarrage de l'app client"/><br/><sub><b>Démarrage</b> : le S se trace, le soleil se lève</sub></td>
<td width="20%" align="center"><img src="docs/images/app-client-accueil.jpg" alt="Accueil client"/><br/><sub><b>Accueil</b> : course, colis, repas, boutiques et « Où allons-nous ? »</sub></td>
<td width="20%" align="center"><img src="docs/images/app-client-services.jpg" alt="Services de proximité"/><br/><sub><b>Services</b> : WhatsApp, gaz, cars, fret, école…</sub></td>
<td width="20%" align="center"><img src="docs/images/app-client-mon-compte.jpg" alt="Mon compte"/><br/><sub><b>Mon compte</b> : commandes, mon commerce, tout en un écran</sub></td>
<td width="20%" align="center"><img src="docs/images/app-client-travaillez-comme-chauffeur.jpg" alt="Travaillez comme chauffeur"/><br/><sub><b>Travaillez comme chauffeur</b> : du client au chauffeur</sub></td>
</tr>
</table>

<table>
<tr>
<td width="33%" align="center"><img src="docs/images/app-chauffeur-demarrage.jpg" alt="Démarrage de l'app chauffeur" width="220"/><br/><sub><b>App chauffeur</b> : symbole orangé, pour la distinguer</sub></td>
<td width="33%" align="center"><img src="docs/images/app-chauffeur-bandeau.jpg" alt="Bandeau chauffeur" width="220"/><br/><sub><b>Bandeau</b> : priorité, gains et courses du jour</sub></td>
<td width="33%" align="center"><img src="docs/images/app-chauffeur-plus-de-services.jpg" alt="Plus de services chauffeur" width="220"/><br/><sub><b>Plus de services</b> : fret, départs, école, tontine, location-vente</sub></td>
</tr>
</table>

<table>
<tr>
<td width="50%" align="center"><img src="docs/images/app-client-vitrine-restaurants.jpg" alt="Repas livrés" width="260"/><br/><sub><b>Repas livrés</b> : ouverts et proches d'abord, préparation, « ouvre à 18:00 »</sub></td>
<td width="50%" align="center"><img src="docs/images/app-client-plat-options.jpg" alt="Options d'un plat" width="260"/><br/><sub><b>Options d'un plat</b> : taille obligatoire, suppléments, quantité</sub></td>
</tr>
</table>

<sub>Captures des apps produites par la CI à chaque modification (`flutter test --update-goldens test_captures`, tests de widgets avec les vraies polices).</sub>

### Sans application ni smartphone

<table>
<tr>
<td width="33%" align="center"><img src="docs/images/suivi-telephone.png" alt="Suivi partagé" width="260"/><br/><sub><b>Suivi partagé</b> : un proche suit le trajet en direct dans son navigateur, sans application.</sub></td>
<td width="33%" align="center"><img src="docs/images/commande-whatsapp.png" alt="Commande depuis WhatsApp" width="260"/><br/><sub><b>Lien de vente WhatsApp</b> : le client commande en 3G sans application et paie à la livraison.</sub></td>
<td width="33%"><sub>

**Pour qui n'a pas d'application**
- un proche suit la course par un simple lien ;
- le client d'une boutique commande depuis WhatsApp ou Facebook ;
- n'importe quel téléphone commande par **USSD** ou par **SMS** (ci-dessous).

Le fond de carte n'apparaît pas dans la capture du suivi (prise sans accès aux serveurs de tuiles) ; en production, il vient d'OpenStreetMap, de CARTO ou de votre serveur de tuiles.

</sub></td>
</tr>
</table>

<p align="center"><img src="docs/images/ussd-sans-internet.png" alt="Commande par USSD" width="100%"/></p>
<p align="center"><i>Commande par USSD, sans Internet. Les quatre écrans sont de vraies réponses de l'API : menu, quartiers de Niamey, confirmation avec la distance, et menu en haoussa.</i></p>

### Le back-office

<p align="center"><img src="docs/images/admin-moyens-de-paiement.png" alt="Moyens de paiement" width="100%"/></p>
<p align="center"><i>Moyens de paiement : Airtel Money en direct avec Moneroo en secours, Moov Money et la carte via iPayMoney, Zamani Cash par code marchand.</i></p>

<table>
<tr>
<td width="50%"><img src="docs/images/admin-connexions-paiement.png" alt="Connexions de paiement"/><br/><sub><b>Connexions</b> : Airtel Money et Wave en direct, iPayMoney, Moneroo et FedaPay, code marchand ; résultat du dernier test.</sub></td>
<td width="50%"><img src="docs/images/admin-connexion-fournisseur.png" alt="Connexion d'un fournisseur"/><br/><sub><b>Connecter un fournisseur</b> : mode test ou production, secrets masqués (4 derniers caractères), URL de notification propre à la marque.</sub></td>
</tr>
<tr>
<td><img src="docs/images/admin-sante-paiements.png" alt="Santé des paiements"/><br/><sub><b>Santé des encaissements</b> : taux de réussite, abandons, délai de confirmation, motifs de refus et paiements sauvés par le secours.</sub></td>
<td><img src="docs/images/admin-paiements-a-verifier.png" alt="Paiements à vérifier"/><br/><sub><b>À vérifier</b> : paiements Zamani Cash par code marchand avec la référence du SMS, et confirmation iPayMoney sans montant, mise de côté au lieu d'être créditée : l'équipe valide ou refuse.</sub></td>
</tr>
</table>

<table>
<tr>
<td width="50%"><img src="docs/images/admin-courses.png" alt="Courses"/><br/><sub><b>Courses</b> : filtres (en cours, colis, prix négocié, signalées), statuts et montants.</sub></td>
<td width="50%"><img src="docs/images/admin-detail-course.png" alt="Détail d'une course"/><br/><sub><b>Détail d'une course</b> : livraison issue d'un lien WhatsApp, paiement encaissé à la livraison, repère pour le livreur.</sub></td>
</tr>
<tr>
<td><img src="docs/images/admin-reversements-commercants.png" alt="Reversements commerçants"/><br/><sub><b>Reversements commerçants</b> : envoyés automatiquement ; l'équipe ne voit que les exceptions (refus de l'opérateur, plafond), avec le motif et la relance en un clic.</sub></td>
<td><img src="docs/images/admin-services-lignes.png" alt="Lignes à places"/><br/><sub><b>Lignes à places</b> : cars Niamey–Zinder, Maradi, Tahoua, Dosso et taxis collectifs, avec prix de la place et tarif des colis par car.</sub></td>
</tr>
<tr>
<td><img src="docs/images/admin-services-fret.png" alt="Bourse de fret"/><br/><sub><b>Bourse de fret</b> : Cotonou–Niamey en route, Lomé–Niamey et Niamey–Agadez ouvertes aux offres.</sub></td>
<td><img src="docs/images/admin-services-quartiers.png" alt="Quartiers et repères"/><br/><sub><b>Quartiers et repères</b> : ils servent aux commandes USSD et SMS (synonymes tolérés : « kasuwa », « autogare »).</sub></td>
</tr>
<tr>
<td><img src="docs/images/admin-services-scolaire.png" alt="Transport scolaire"/><br/><sub><b>Transport scolaire</b> : abonnements payés par mobile money ; les parents sont prévenus à chaque montée et arrivée.</sub></td>
<td><img src="docs/images/admin-services-location-vente.png" alt="Location-vente"/><br/><sub><b>Location-vente</b> : moto ou tricycle payé jour après jour sur le portefeuille du chauffeur.</sub></td>
</tr>
<tr>
<td><img src="docs/images/admin-services-partage-benefices.png" alt="Partage des bénéfices"/><br/><sub><b>Partage des bénéfices</b> : aperçu par score (courses × qualité) avant de distribuer aux chauffeurs associés.</sub></td>
<td><img src="docs/images/admin-services-recompenses.png" alt="Récompenses"/><br/><sub><b>Récompenses</b> : crédit et internet envoyés automatiquement ; ici, la seule demande refusée par le fournisseur.</sub></td>
</tr>
<tr>
<td><img src="docs/images/admin-prospects.png" alt="Prospects partenaires"/><br/><sub><b>Prospects partenaires</b> : parcs, gares, boutiques et vendeurs de véhicules à démarcher, étape par étape, invitation SMS vers « Devenir partenaire ».</sub></td>
<td><img src="docs/images/admin-location-vente-offres.png" alt="Offres de location-vente"/><br/><sub><b>Offres de location-vente</b> : demandes des chauffeurs et contrat créé aux montants qu'ils ont vus.</sub></td>
</tr>
<tr>
<td><img src="docs/images/admin-restaurants-boutiques.png" alt="Restaurants et boutiques"/><br/><sub><b>Restaurants &amp; boutiques</b> : fiches créées ou reprises des candidatures, activation, et commandes suivies étape par étape (une commande bloquée se clôt en un clic).</sub></td>
<td><img src="docs/images/admin-menu-restaurant.png" alt="Menu d'un restaurant"/><br/><sub><b>Menu d'un restaurant</b> : rubriques, prix, options obligatoires (accompagnement, taille), stock et « épuisé ».</sub></td>
</tr>
<tr>
<td><img src="docs/images/admin-chauffeurs.png" alt="Chauffeurs"/><br/><sub><b>Chauffeurs</b> : dossiers, validation, véhicules, notes, portefeuille.</sub></td>
<td><img src="docs/images/admin-confiance-conformite.png" alt="Confiance et conformité"/><br/><sub><b>Confiance &amp; conformité</b> : permis vérifiés, selfies, contestations, export pour les autorités (HAPDP).</sub></td>
</tr>
<tr>
<td><img src="docs/images/admin-tarifs.png" alt="Villes et tarifs"/><br/><sub><b>Villes &amp; tarifs</b> : prise en charge, prix au km et à la minute, majorations horaires, camions et déménagement.</sub></td>
<td><img src="docs/images/admin-marques-white-label.png" alt="Marques"/><br/><sub><b>Marques (white label)</b> : pays, devise, couleurs, support et options (dont les services de proximité).</sub></td>
</tr>
<tr>
<td><img src="docs/images/admin-paiements.png" alt="Paiements"/><br/><sub><b>Paiements</b> : moyen et fournisseur, bascule sur le secours, référence déclarée, statut ; rapprochement automatique.</sub></td>
<td><img src="docs/images/admin-croissance.png" alt="Croissance"/><br/><sub><b>Croissance</b> : parrainage, objectifs chauffeurs, forfaits sans commission.</sub></td>
</tr>
<tr>
<td><img src="docs/images/admin-tableau-de-bord-clair.png" alt="Thème clair"/><br/><sub><b>Thème clair</b> : un clic pour basculer, contrastes vérifiés.</sub></td>
<td><img src="docs/images/admin-connexion.png" alt="Connexion"/><br/><sub><b>Connexion</b> : double authentification (TOTP) pour l'équipe, verrouillage après 5 échecs.</sub></td>
</tr>
<tr>
<td><img src="docs/images/console-equipe.jpg" alt="Équipe"/><br/><sub><b>Équipe</b> : chaque membre avec son rôle (intégré ou personnalisé), sa double authentification, et les actions permises : modifier, bloquer, nouveau mot de passe.</sub></td>
<td><img src="docs/images/console-roles-permissions.jpg" alt="Rôles et permissions"/><br/><sub><b>Rôles et permissions</b> : 42 permissions par groupe (lecture, modification, sensible) ; personne ne donne une permission qu'il n'a pas.</sub></td>
</tr>
</table>

### 🎨 Identité visuelle

<p align="center"><img src="docs/images/identite-visuelle.png" alt="Identité visuelle de Sondaa" width="100%"/></p>

**Sondaa** vient de *sõnda*, « maintenant » en zarma, avec le *a* final allongé comme à l'oral pour insister. Le symbole est un **S tracé comme une route qui serpente** jusqu'au soleil du Sahel ; le second « a » du logotype, en vert, marque la destination. Logos vectoriels, icônes des stores, favicons et image de partage dans [`brand/`](brand/) ; le nom et ses vérifications dans [NOM-ET-NUMEROLOGIE.md](NOM-ET-NUMEROLOGIE.md).

## 🧩 Fonctionnalités

| | |
|---|---|
| **Passager** | Connexion par SMS (OTP), choix du départ et de la destination sur la carte, devis par catégorie (éco et confort pour une course ; moto et tricycle pour un colis), code promo, paiement par mobile money (espèces seulement si la marque les accepte), suivi du chauffeur en direct, code de démarrage à 4 chiffres, partage du trajet, bouton SOS, notation, historique |
| **Chauffeur** | Inscription avec photos des documents, validation par l'équipe, passage en ligne ou hors ligne, offres de course avec compte à rebours, navigation, encaissement, portefeuille (commissions, recharge, retrait mobile money), revenus |
| **Attribution** | Offre au chauffeur libre le plus proche (index géographique Redis), expiration après 15 s puis passage au suivant, élargissement du rayon, verrou anti double attribution |
| **Tarifs** | Par ville et par catégorie (prise en charge, km, minute, minimum, frais), majorations par jour et par heure, arrondi, prix final recalculé sur le trajet réel et plafonné à +25 % du devis |
| **Argent** | Commission configurable par marque. Course en espèces : la commission est débitée du chauffeur. Course payée en ligne : la part du chauffeur lui est créditée. Part reversée aux parcs (flottes). Solde minimum avant blocage |
| **Paiements** | Au Niger : Airtel Money, Moov Money (Flooz), Zamani Cash, MyNita, Amanata, Wave, Coris Money, Al Izza, carte ; espèces désactivées par défaut. Autres pays : Orange Money, Moov Money, Wave, Sama Money, MTN MoMo. En direct : Airtel Money, Wave Checkout, Orange Money Web Pay. Agrégateurs : iPayMoney, Moneroo, FedaPay, CinetPay, PayDunya. Sans API : code marchand validé par l'équipe. Secours automatique, montants min./max., identifiants chiffrés par marque, webhooks signés puis revérifiés, protégés contre les doublons. **Envois automatiques** (reversements, retraits, récompenses) avec plafonds et rapprochement |
| **Moyens de paiement** (back-office) | Moyens proposés et leur ordre, fournisseur principal et de secours, connexions en mode test ou production avec bouton « Tester », URL de notification à copier, santé des encaissements, paiements par code marchand à vérifier |
| **Repas et boutiques** | Vitrine des restaurants et boutiques, menus avec options, acceptation par le commerce avec temps de préparation, livreur lancé à la fin de la préparation, paiement à la livraison crédité au commerce (voir [Restauration](#restauration-et-vitrine-des-commerces)) |
| **Services de proximité** | USSD et SMS, liens de vente WhatsApp, gaz et eau, points relais, transport scolaire, offres de saison, convois, cars et taxis collectifs, colis par car, bourse de fret avec suivi hors réseau, tontine, location-vente, partage des bénéfices (voir [Services de proximité](#services-de-proximité)) |
| **White label** | Chaque marque a son pays, sa devise, son indicatif, son fuseau, ses langues, ses couleurs, son logo, ses moyens de paiement, sa commission et son support. Les apps lisent leur configuration au démarrage |
| **Back-office** | Tableau de bord en temps réel, carte en direct, courses, chauffeurs (documents, validation, solde), passagers, paiements, reversements commerçants, services de proximité, tarifs, promos, SOS, marques avec aperçu de l'app, équipe, rôles personnalisés et matrice des permissions, journal d'audit |
| **Sécurité** | JWT avec renouvellement, limite de requêtes sur les OTP, rôles intégrés (superadmin, admin, support, gestionnaire de parc) et rôles personnalisés par marque avec 42 permissions vérifiées sur chaque route du back-office, sans escalade possible, documents privés servis par liens signés et expirants, journal d'audit |

### Recherche de chauffeurs et parcours de course

Quand une course est commandée, la plateforme cherche les chauffeurs **en ligne, libres et de la bonne catégorie** autour du point de départ, à partir des positions GPS que leur application envoie en continu (index géographique Redis), dans un rayon de 5 km puis 10 km. Elle les classe comme le font les grands services de VTC :

- **Qui arrivera le plus vite** : temps estimé pour rejoindre le client (détour de la route compris), pénalité pour un véhicule qui roule dans l'autre sens.
- **Priorité du chauffeur** : points gagnés avec la note des passagers, le taux de courses acceptées et l'ancienneté, perdus avec les désistements. Un point vaut 15 secondes d'avance ; le chauffeur voit le détail dans « Ma priorité ».
- **Commandes en chaîne** : un chauffeur qui dépose son client à moins de 1,5 km reçoit une course qui démarre à moins de 2 km de là. Elle s'active à la fin de la course en cours. L'acceptation et la fin de course sont atomiques (scripts Redis).
- L'offre va à un chauffeur à la fois (15 s pour accepter), puis au suivant ; en mode « prix proposé », aux 15 meilleurs en même temps.

Côté passager et côté chauffeur :

- **Avant de commander** : les voitures libres autour (positions ramenées à une grille de 200 m, aucune si moins de 2) et « voiture à N min » par catégorie (`GET /rides/nearby`, réservé aux passagers, limité).
- **Heure d'arrivée annoncée** à l'acceptation ; si le chauffeur a plus de 3 minutes de retard, l'annulation est gratuite.
- **Attente au départ** : minutes gratuites par catégorie (3 par défaut), puis la minute est facturée (15 au plus) et ajoutée au prix. Elle ne compte que si le chauffeur s'est déclaré arrivé à moins de 500 m du client. Réglable par catégorie et désactivable par marque (`paidWaiting`, `chainOrders`).
- **Destinations proposées** : favoris et lieux où le passager va souvent à cette heure-ci (`GET /me/destinations`).

### Un compte, deux applications

Charte **claire** : fonds blancs et gris très clairs, texte foncé, couleurs de la marque en accent, carte en couleurs (CARTO Voyager) lisible en plein soleil ; l'écran de démarrage reste foncé. Comme chez Yango, il y a **deux applications** : l'app client, légère, pour commander ; l'app chauffeur, avec le GPS en continu, pour travailler. **Un même numéro sert dans les deux** : un chauffeur peut commander comme client (jamais sa propre course), chaque app garde son rôle et ses notifications.

- **Accueil client** : tuiles de services (Course « à partir de N min », Livraison, Déménagement, Fret, Plus), grande barre « Où allons-nous ? », favoris et destinations fréquentes ; voitures libres autour sur la carte.
- **Mon compte** : historique, assistance, services, profil, réductions, paiement à la livraison, **Travaillez comme chauffeur**, Devenir partenaire, sécurité, et la **fiabilité du client** (« Top ! Peu d'annulations ») : au-delà de 25 % d'annulations après l'acceptation d'un chauffeur, la recherche démarre 8 secondes plus tard.
- **Travaillez comme chauffeur** : les étapes et les conditions, puis l'app chauffeur s'ouvre (lien `<marque>-driver://open`) ou se télécharge (lien réglé dans la console, « Marques »).
- **App chauffeur** : bandeau priorité, gains et courses du jour ; « Ma priorité » détaille les points.

### Inscriptions, partenaires et webhooks

Les parcours complets (chauffeur, livreur, camionneur, partenaires, clients, console) sont décrits pas à pas dans le document « Workflows TaaGo et Sondaa ».

- **Dossier du chauffeur, du livreur ou du camionneur** : l'app affiche « Mon dossier », une liste de contrôle (`GET /driver/me/checklist`) qui dit ce qui manque et qui doit agir. La console montre l'avancement dans la file de validation. Avec `strictOnboarding` (actif par défaut), la validation est refusée tant qu'une pièce manque. Refus et suspension exigent un motif, envoyé par notification et SMS, comme toute pièce refusée.
- **Permis** : une classe lourde ajoutée après la validation est contrôlée contre la catégorie du permis ; un permis refusé met le chauffeur hors ligne ; un permis expiré ne peut pas être déclaré vérifié.
- **Candidatures partenaires** : point relais, parc, vendeur, opérateur de ligne, transport scolaire, transporteur, commerçant et vendeur de véhicules candidatent depuis l'app (« Devenir partenaire »). L'équipe décide dans « Candidatures partenaires ». À la validation, la plateforme crée ce qui peut l'être : point relais, parc (aussi pour une société de transport), ligne de car et produit du catalogue en brouillon inactif à vérifier. Chaque décision est journalisée.
- **Gestionnaire de parc** : un espace « Mon parc » (chauffeurs, courses de la semaine, note, solde) et des reversements plafonnés au solde. La part d'un parc reste entre 0 et 50 %.
- **Code d'invitation des parcs** : chaque parc a un code de 6 caractères (sans 0/O ni 1/I), envoyé par SMS au gérant quand il est accepté. Le chauffeur le saisit dans l'app (« Mon parc ») et se rattache seul : un parc à la fois, 5 essais par heure. Le gérant ou l'équipe renouvelle le code ; le gérant peut retirer un chauffeur.
- **Prospects partenaires** : la console garde la liste des entreprises à démarcher (parcs, gares, boutiques, vendeurs de véhicules). Import d'un tableur (500 lignes, numéros du pays seulement, doublons ignorés, lignes refusées expliquées), étapes à contacter → contacté → visité → inscrit → actif, invitation SMS vers « Devenir partenaire » (une par jour et par entreprise, plafond par marque), réponse STOP respectée. La candidature déposée avec le même numéro est rattachée toute seule.
- **Vendeurs de véhicules et location-vente** : un vendeur accepté publie ses offres (prix, apport, échéance par jour, stock) ; les chauffeurs les voient dans « Acheter un véhicule » et envoient une demande ; l'équipe crée le contrat de location-vente aux montants de l'offre, stock décompté, une seule fois par demande. Le vendeur voit le prénom du chauffeur, jamais son numéro.
- **Webhooks sortants** (`PUT /me/webhook`) : `ride.accepted`, `ride.started`, `ride.completed`, `ride.cancelled`, `cod.paid`, `sale_order.created`. Chaque envoi est signé (`X-Signature: t=…,v1=HMAC-SHA256(t.corps)`), va seulement vers une adresse https publique (vérifiée à la connexion), est retenté deux fois puis mis en pause après 20 échecs.
- **Codes de retrait et de livraison** (relais, colis de car, fret) : bloqués après 5 erreurs en une heure, essais comptés avant la comparaison.

### Paiement mobile money

Le client paie dans l'application, sur la page de suivi ou depuis un lien WhatsApp avec le moyen qu'il utilise déjà. Tout se règle dans **Back-office > Moyens de paiement**, marque par marque, sans toucher au serveur.

**Au Niger (Sondaa)**

| Moyen | En direct chez l'opérateur | Par un agrégateur | Sans API |
|---|---|---|---|
| Airtel Money | Airtel Money Open API (validation sur le téléphone, envois automatiques) | iPayMoney, Moneroo, FedaPay | code marchand |
| Moov Money (Flooz) | | iPayMoney | code marchand |
| Zamani Cash (ex-Orange Money) | | iPayMoney, Moneroo | code marchand |
| MyNita | | Moneroo | code marchand |
| Amanata | | Moneroo | code marchand |
| Wave | Wave Checkout (dès l'ouverture de votre compte marchand au Niger) | | code marchand |
| Coris Money | | | code marchand |
| Al Izza Business Pay | | | code marchand |
| Carte bancaire | | iPayMoney, Moneroo, FedaPay | |

Ce sont les huit émetteurs de monnaie électronique du Niger (liste BCEAO de février 2026). iPayMoney est l'agrégateur nigérien agréé comme établissement de paiement ; Moneroo couvre aussi MyNita et Amanata. Les espèces sont désactivées par défaut : l'équipe peut les réactiver dans le back-office. Au Mali, [TaaGo](https://github.com/optimiumnexusllc/TaaGo) propose Orange Money, Moov Money, Wave, Sama Money et la carte. Le même code sert les deux pays : la liste des fournisseurs s'adapte au pays de la marque.

| | Comment ça marche |
|---|---|
| **Connexions** | Un fournisseur par carte : identifiants, mode **test** (bac à sable) ou **production**, bouton **Tester la connexion** (appel authentifié, résultat mémorisé). Les valeurs secrètes sont chiffrées en base (AES-256-GCM) et ne sont plus jamais affichées : seuls leurs 4 derniers caractères le sont. Chaque modification est journalisée, sans les valeurs |
| **Moyens proposés** | Pour chaque moyen : libellé, fournisseur principal, **fournisseur de secours**, montants minimum et maximum, ordre d'affichage dans les apps. Une couverture non annoncée par le fournisseur déclenche un avertissement |
| **Secours automatique** | Si le fournisseur principal est injoignable ou refuse de créer le paiement, le secours prend le relais dans la même seconde. Le paiement garde la trace de la bascule |
| **Notifications** | Une URL par marque et par fournisseur (`/payments/webhook/<fournisseur>/t/<marque>`). La signature est vérifiée avec les identifiants de la marque (secret iPayMoney, HMAC Moneroo et Wave), puis le statut et le montant sont **revérifiés auprès du fournisseur** avant tout crédit. iPayMoney n'ayant pas d'API de statut publiée, son webhook signé fait foi |
| **Code marchand** | Pour un opérateur sans API ou en attendant un contrat : le client paie le numéro marchand Zamani Cash ou Flooz par USSD, puis saisit la référence du SMS sur une page légère. Le paiement passe « à vérifier », l'équipe valide après contrôle du relevé. Une référence ne sert qu'une fois |
| **Santé** | Par fournisseur et par moyen : taux de réussite, refus, abandons, délai médian de confirmation, dernier succès, motifs de refus, paiements sauvés par le secours |
| **Compatibilité** | Sans connexion dans le back-office, les clés du fichier `.env` continuent de servir. Le bilan de mise en service vérifie chaque moyen actif : connexion en production, dernier test réussi |

<p align="center"><img src="docs/images/paiement-code-marchand.png" alt="Paiement par code marchand" width="300"/><br/><sub>Paiement Zamani Cash par code marchand : numéro, consignes et référence du SMS, sur une page qui tient en 3G.</sub></p>

> **À faire de votre côté** : ouvrir les comptes marchands (Airtel Money, iPayMoney, et Wave dès son ouverture au Niger), saisir leurs clés en mode test, faire un paiement réel de 100 F, puis passer en production. Les champs d'API suivent la documentation publique de chaque fournisseur ; votre contrat peut les faire varier, d'où le test systématique.

### Colis payé à la livraison

C'est le premier besoin des boutiques en ligne et des vendeurs sur WhatsApp et Facebook à Niamey : le client paie le colis à la livraison.

**Au Niger, le destinataire paie lui-même par mobile money** (les espèces sont désactivées) :

```
Boutique ── commande le colis + « 25 000 à encaisser » ──▶ Sondaa ── SMS au destinataire : lien de paiement signé
Destinataire ── ouvre le lien (page légère, 3G), choisit MyNita, Airtel, Amanata… ──▶ valide sur son téléphone
Sondaa ── paiement confirmé ──▶ argent en séquestre ; livreur prévenu « colis payé »
Livreur ── saisit le code du destinataire ──▶ remise (refusée tant que le colis n'est pas payé) ; solde commerçant +24 750 (frais 1 %, min. 100)
```

| | |
|---|---|
| **Sans argent liquide** | Le livreur ne porte jamais l'argent du colis : pas de risque de vol ni de livreur qui disparaît avec la recette, pas de monnaie à rendre |
| **Lien signé** | Seul le destinataire reçoit le lien ; une fausse clé est refusée. La demande de paiement part vers SON numéro. Une demande à la fois (pas de double paiement), 5 par heure et par colis au plus ; un refus réactive le bouton |
| **Le livreur relance** | Bouton « Renvoyer le lien de paiement » (une fois par minute, 5 fois par colis, pendant la livraison) ; un colis impayé à la remise est signalé à l'équipe |
| **Argent protégé** | Séquestre jusqu'à la remise : un commerçant ne peut pas retirer puis annuler. Crédit versé une seule fois. Livraison annulée après paiement, ou paiement arrivé après l'annulation : rien n'est versé, le remboursement du destinataire est signalé à l'équipe |

Pour une marque qui accepte les espèces (TaaGo au Mali, par exemple), le livreur peut aussi encaisser en main propre :

```
Boutique ── commande le colis + « 25 000 à encaisser » ──▶ Sondaa ── SMS au destinataire (montant + code)
Livreur ── encaisse 25 000 en espèces, saisit le code ──▶ portefeuille livreur −25 000 (argent détenu pour la boutique)
Boutique ── solde commerçant +24 750 (frais 1 %, min. 100) ──▶ demande de reversement Airtel Money / Moov Money / Zamani Cash
Envoi ── automatique vers le mobile money du commerçant (l'équipe ne traite que les exceptions)
```

| | |
|---|---|
| **Côté boutique** | Montant à encaisser saisi avec le destinataire ; écran *Paiement à la livraison* : solde, mouvements, reversements vers son mobile money |
| **Côté livreur** | Montant affiché dans l'offre **avant** d'accepter ; à la remise, l'app demande de confirmer l'encaissement avant le code du destinataire |
| **Comptabilité** | Écritures dans une seule transaction, encaissement impossible à rejouer, frais séparés au journal, montant retenu dès la demande de reversement (pas de double demande) |
| **Back-office** | Page *Reversements commerçants* : les envois partent seuls ; l'équipe ne voit que les exceptions (refus de l'opérateur, plafond) et relance l'envoi, paie à la main avec la référence, ou refuse (montant restitué) |
| **Réglages** | Option activable par marque ; frais (%) et minimum par colis réglés par le super-admin |

> Paiement en espèces (marque qui les accepte) : l'argent encaissé est retenu sur le portefeuille du livreur : il le reverse en rechargeant son portefeuille par mobile money, comme pour les commissions des courses en espèces. Un livreur dont le solde passe sous le seuil autorisé ne reçoit plus de courses avant d'avoir reversé.

### Restauration et vitrine des commerces

Deux tuiles de l'accueil, **Repas** et **Boutiques**, ouvrent la vitrine : les commerces ouverts et les plus proches d'abord, recherche par plat (« brochettes », « bissap »), filtre par spécialité. Le client compose son panier, options comprises, et commande ; il ne paie rien tant que le commerce n'a pas accepté.

```
Client ── panier (2 × riz sauce arachide, grand, viande + œuf ; 1 bissap) ──▶ Sondaa recalcule les prix du menu : 5 900
Restaurant ── sonnerie, notification et SMS « nouvelle commande #4821 » ──▶ Accepter (prête dans 30 min) ou Refuser (motif)
Sondaa ── 22 min plus tard (30 − 8 min de trajet du livreur) ──▶ course de livraison au nom du client, 5 900 à encaisser
Livreur ── retire la commande #4821 au comptoir, la remet contre le code du client ──▶ restaurant crédité de 5 800 (frais déduits)
```

| | |
|---|---|
| **Côté client** | Vitrine avec distance, temps de préparation et « ouvre à 18:00 » ; options obligatoires et suppléments ; total affiché avant de commander (articles + course estimée) ; *Mes commandes* : en attente, en préparation (« prêt vers 19:40 »), en livraison avec suivi sur la carte, livrée ; annulation libre tant que le commerce n'a pas accepté |
| **Côté commerce** | *Mon compte > Mon commerce* : commandes à accepter (délai de 8 minutes, sinon annulation automatique), temps de préparation choisi à chaque commande, « C'est prêt » pour faire partir le livreur tout de suite, « Fermé maintenant » pour 30 min à 12 h ; menu modifiable (prix, rubriques, options, stock, épuisé), horaires (plages de nuit acceptées : 18:00–02:00) et commande minimum |
| **Argent** | Les prix viennent toujours du menu, jamais de l'app ; la marchandise passe par le [paiement à la livraison](#colis-payé-à-la-livraison) (séquestre mobile money au Niger), la course est réglée par le client avec son moyen habituel ; une commande refusée, expirée ou annulée ne coûte rien et remet le stock |
| **Données personnelles** | Le commerce voit le prénom du client, son quartier et sa consigne (« sans piment »), jamais son numéro ni sa position exacte, qui restent au livreur ; notifications au texte neutre |
| **Arrivée des commerces** | Candidature « Restaurant » ou « Boutique » dans *Devenir partenaire* (emplacement obligatoire) : la fiche est créée en brouillon à la validation, le commerce ajoute son menu, l'équipe vérifie et active ; ou création directe dans la console (*Restaurants & boutiques*) avec le numéro du propriétaire |
| **Au comptoir** | Le commerce voit le **code de retrait** à donner au livreur : il prouve que la commande a bien été remise. Le client n'étant pas au départ, ni « passager absent », ni attente payante sur ces courses (le retard d'un commerce n'est jamais payé par le client) |
| **Robustesse** | Une seule course par commande, même avec plusieurs « C'est prêt » ou plusieurs serveurs (commande réservée en base avant la création de la course) ; course perdue (aucun livreur) : la commande revient au commerce « à relancer » ; acceptation et refus protégés contre les doubles clics ; stock décompté sous condition (5 clients pour 2 bissaps : 2 commandes, 3 refus) ; sans livreur, 6 essais puis le commerce relance d'un clic |
| **Réglages** | Options *Restauration* et *Vitrine des boutiques* activables séparément par marque (*Marques*) |

### Services de proximité

Les grandes plateformes s'arrêtent au smartphone et à la ville. Sondaa va là où elles ne vont pas : les téléphones sans Internet, le commerce sur WhatsApp, les cars et les taxis collectifs, les camions sur les corridors, la vie de famille, et les chauffeurs eux-mêmes.

#### Pour tous, même sans smartphone

| | |
|---|---|
| **USSD** | Menu `CON` / `END` au format Africa's Talking (repris par la plupart des passerelles) : taxi, colis, suivi, annulation, choix de la langue ; « Payer avec » liste les portefeuilles mobiles activés. Les quartiers sont proposés par pages de 8. Le prix estimé et le code de démarrage s'affichent, puis tout arrive par SMS |
| **SMS** | `TAXI Plateau > Harobanda`, `COLIS … > … 90123456`, avec le portefeuille en dernier mot si on veut (`… NITA`, `… AIRTEL`, `… AMANA`), `STATUT`, `ANNULER`. `MOTO …` répond que la moto livre les colis et propose TAXI ou COLIS. Recherche tolérante (accents, synonymes : « kasuwa », « autogare ») |
| **Repères** | Le livreur reçoit le repère écrit (« derrière la mosquée, portail vert ») et un message vocal chiffré |
| **Adresse mémorisée** | Le destinataire peut, **s'il le veut**, mémoriser son lieu depuis sa page de suivi. Un expéditeur qui lui a déjà livré un colis peut ensuite y envoyer le livreur **sans jamais voir les coordonnées**. Un inconnu qui connaît seulement le numéro ne voit rien. L'adresse s'efface en un geste |
| **Points relais** | Boutiques de quartier qui reçoivent les colis. Le destinataire retire le sien avec un code reçu par SMS, et la boutique est rémunérée à chaque remise |

#### Commerce

| | |
|---|---|
| **Lien de vente WhatsApp** | Le commerçant crée un article (prix, stock, livraison) et partage le lien. La page de commande est légère et fonctionne en 3G, avec aperçu WhatsApp. Le client indique son quartier ou sa position. Une course avec paiement à la livraison part au moment choisi par le commerçant, ou aussitôt |
| **Avance de trésorerie** | Jusqu'à 50 % des paiements à la livraison en route, pour les commerçants qui ont déjà 5 encaissements. Frais de 2 % ; l'avance se rembourse seule sur les encaissements suivants |
| **Gaz et eau** | Catalogue de dépôt (bonbonnes avec échange de bouteille, packs et bidons d'eau). Le livreur encaisse la marchandise **pour le dépôt**, jamais pour l'acheteur |

#### Famille, saisons, événements

| | |
|---|---|
| **Transport scolaire** | Lignes maison → école, abonnement mensuel payé par mobile money. Chaque montée et arrivée est notifiée aux deux parents (notification et SMS), sans doublon. Le chauffeur de la ligne est rémunéré à chaque paiement |
| **Offres de saison** | Exemple : moutons de Tabaski, avec un prix par mouton ajouté au trajet sur la période de l'offre. Le prix unitaire est **toujours fixé par le serveur** |
| **Convois** | Mariage, baptême, funérailles, délégation : de 2 à 30 véhicules réservés ensemble, avec une remise de groupe (5 % dès 3, 10 % dès 6). Tout ou rien : si un véhicule ne peut être réservé, rien n'est retenu. Une annulation libère tout le convoi |

#### Lignes à places

| | |
|---|---|
| **Cars interurbains** | Départs programmés par la compagnie et sièges numérotés, sans surréservation possible. Billet à code envoyé par SMS, contrôlé une seule fois à la montée. Paiement en espèces ou par mobile money |
| **Sotrama / taxi collectif** | Le chauffeur annonce son départ (« 4 places dans 10 min »), les passagers réservent leur place |
| **Colis par car** | Tarif au poids et suivi public : enregistré → déposé → chargé → arrivé → retiré. Le code de retrait est envoyé au destinataire à l'arrivée et n'est jamais montré à l'expéditeur |

#### Fret longue distance

| | |
|---|---|
| **Bourse** | L'expéditeur publie une charge ; les transporteurs font une offre, il choisit. Une commission de 5 % est prélevée à la livraison |
| **Retour à vide** | Le camionneur annonce son trajet retour, et les charges compatibles (villes, date ±3 jours, charge utile) lui sont présentées en premier |
| **Hors réseau** | Le téléphone garde les positions sans réseau et les envoie dès qu'il le retrouve, par lots de 500. Les doublons sont écartés et les heures futures refusées. Le suivi montre les **trous de suivi** et les **points de passage** (frontières, péages, incidents), sur un lien public à partager avec le destinataire |
| **Corridors et documents** | Frontières, documents exigés, zones sans réseau connues. Lettre de voiture, facture, déclaration en douane : joints, chiffrés, servis par liens signés |

#### Chauffeurs associés et fidélité

| | |
|---|---|
| **Tontine** | Créée entre chauffeurs. L'ordre de passage est tiré au sort par un générateur cryptographique, puis la cotisation est prélevée sur le portefeuille et la cagnotte versée à tour de rôle |
| **Location-vente** | Échéance journalière prélevée une seule fois par jour, jamais le jour de repos. Au-delà du délai de grâce, le véhicule est immobilisé (plus de courses) jusqu'à la recharge |
| **Partage des bénéfices** | Aperçu calculé par score (courses × qualité), puis distribution définitive sur les portefeuilles |
| **Récompenses clients** | Des points pour chaque course, échangés contre du crédit téléphonique ou de l'internet. En cas de refus, les points sont restitués |

#### Au Niger (Sondaa)

- **Lignes** : Niamey–Zinder, Niamey–Maradi, Niamey–Tahoua, Niamey–Dosso, et les taxis collectifs Grand marché–Aéroport et Harobanda–Petit marché.
- **Corridors** : Cotonou–Niamey (Malanville / Gaya), Lomé–Niamey (Cinkassé, Kantchari), Niamey–Agadez et Niamey–Zinder, avec leurs zones sans réseau connues (Tahoua–Agadez, Kantchari–Niamey…), où le suivi différé prend le relais.
- **Zones** : Niamey, puis Kollo, Kouré, Karma, Balleyara et Dosso (sans moto à Dosso).
- **Divers** : 14 quartiers et repères de Niamey ; **Airtel Money en direct** (API Open Airtel Africa) ; Moov Money et Zamani Cash via l'agrégateur ; récompenses Airtel et Moov ; menus USSD en haoussa et en zarma.

### Envois automatiques

Plus rien n'attend l'équipe dans le cas normal : l'argent et les récompenses partent seuls, et l'équipe n'intervient que sur les exceptions.

| | |
|---|---|
| **Reversements commerçants** | Envoi immédiat vers le mobile money du commerçant. Chaque moyen a son canal : Wave et Airtel Money par leur propre API ; Orange Money, Moov Money et les autres par l'API Transfert de CinetPay. Une référence de l'opérateur est enregistrée et le commerçant est prévenu par notification et par SMS |
| **Avances** | Créditées instantanément sur le solde ; le commerçant les reçoit ensuite par l'envoi automatique |
| **Retraits chauffeurs** | Même canal d'envoi, avec repli sur CinetPay Transfert si l'opérateur n'a pas d'API d'envoi |
| **Récompenses** | Crédit téléphonique et forfaits internet envoyés par Reloadly (opérateur détecté depuis le numéro, montant en francs CFA) |
| **Garde-fous** | Plafonds par envoi et par commerçant et par jour (`AUTO_PAYOUT_MAX`, `AUTO_PAYOUT_DAILY_MAX`). Chaque demande est réservée avant l'envoi, donc jamais payée deux fois. Une réponse incertaine (coupure réseau) laisse l'envoi « en cours » : il ne peut être ni refusé ni renvoyé tant que l'opérateur n'a pas confirmé |
| **Rapprochement** | Chaque minute, les envois « en cours » sont vérifiés auprès de l'opérateur, puis confirmés ou renvoyés à l'équipe avec le motif. Au-delà de 24 h sans réponse, un signalement est ajouté |
| **Exceptions** | Refus de l'opérateur ou dépassement de plafond : la demande arrive au back-office avec son motif. L'équipe **relance l'envoi automatique** en un clic (y compris au-delà du plafond, sur sa décision), paie à la main avec la référence, ou refuse (montant ou points restitués) |

### Suivi des camions en arrière-plan

| | |
|---|---|
| **Application fermée, écran éteint** | Dès le démarrage d'un transport, un service Android de premier plan (notification « Transport en cours ») relève une position par minute. Sur iOS, le mode « localisation en arrière-plan » fait de même |
| **Sans réseau** | Positions mises de côté sur le téléphone (jusqu'à environ 3 jours), envoyées dès le retour du réseau, par lots |
| **Reprise automatique** | Le suivi reprend seul à l'ouverture de l'application et s'arrête à la livraison |
| **Silence surveillé** | Sans position depuis 2 h : le chauffeur est relancé et le suivi redémarre. Depuis 6 h : l'expéditeur est prévenu par notification et SMS, en citant les zones sans réseau connues du corridor. Une alerte par épisode de silence |

> **Limites connues :**
> - **Langues locales** : les menus en haoussa et en zarma sont une première version, à faire relire par des locuteurs avant le lancement.
> - **Comptes opérateurs** : les envois automatiques demandent vos comptes (code secret Airtel pour les versements, mot de passe Transfert CinetPay pour Moov et Zamani, à condition que votre contrat CinetPay couvre ces opérateurs au Niger, compte Reloadly). Sans eux, la plateforme bascule seule sur la file manuelle, et le bilan de mise en service le signale.
> - **CinetPay** : certains comptes exigent une validation des transferts par e-mail, à faire désactiver par CinetPay.
> - **Message vocal** : l'enregistrement du repère depuis l'application arrive dans une prochaine version (il s'envoie déjà par l'API).

### Confiance, conformité, équité

Ces ajouts répondent aux points où les grandes plateformes sont le plus critiquées en Afrique. Détails et réglages : [CONFIANCE-ET-SOUVERAINETE.md](CONFIANCE-ET-SOUVERAINETE.md).

| | |
|---|---|
| **Appels masqués** | Passager et chauffeur s'appellent via la plateforme : aucun numéro n'apparaît dans l'app ni dans l'API. Le chauffeur peut aussi joindre le proche transporté et le destinataire d'un colis. Appels limités à la course et aux 2 h suivantes (objet oublié), 8 appels maximum par course. Fournisseurs : Africa's Talking ou Twilio |
| **Selfie chauffeur** | Exigé avant de passer en ligne, valable 12 h (réglable). Consigne de geste tirée au hasard et à usage unique : une ancienne photo ne passe pas. Revue humaine ou service de comparaison faciale. Un refus déconnecte le chauffeur sur-le-champ |
| **Selfie passager** | En option par marque, avant la 1re course. Le chauffeur voit le badge « identité vérifiée » |
| **Permis vérifiés** | Un chauffeur ne peut pas être validé tant que son permis n'a pas été vérifié auprès de l'autorité, avec la référence de la réponse. Permis ou assurance expirés : passage en ligne refusé, déconnexion automatique, rappels à J-30, J-7 et J-1. Export CSV pour les autorités |
| **Équité chauffeurs** | « Passager absent » clôt la course sans pénalité après 5 min d'attente et verse les frais d'attente. Contestations (commission, pénalité, frais, note…) traitées dans le back-office avec remboursement tracé. Commission affichée sur chaque course |
| **Effet de réseau** | Carte des zones où des passagers attendent ou n'ont pas trouvé de chauffeur dans l'heure, mise à jour chaque minute dans l'app chauffeur |
| **Souveraineté** | Région d'hébergement déclarée, serveur de cartes configurable (auto-hébergeable), polices embarquées dans l'app (plus aucun appel à Google Fonts), export complet de ses données par chaque utilisateur |
| **Conformité** | Raison sociale et n° d'autorisation d'exploiter affichés dans les apps |

### Déménagement et fret

| | |
|---|---|
| **Quatre services** | Course, colis, déménagement, fret : chaque catégorie de véhicule déclare les services qu'elle assure, l'app ne propose que les véhicules adaptés |
| **Flotte utilitaire** | Camionnette 12 m³ / 1,2 t, camion de déménagement 20 m³ / 3,5 t, porteur 10 t, semi-remorque 30 t (tarifs et capacités réglables dans *Villes & tarifs*) |
| **Prix transparent** | Trajet + déménageurs (par personne) + étages sans ascenseur + assurance facultative en % de la valeur déclarée ; détail affiché avant de commander, conservé au prix final |
| **Capacité** | Un véhicule trop petit (poids, volume, déménageurs) n'est pas proposé ; la raison est expliquée ; chargement hors flotte refusé clairement |
| **Preuves** | Photo du chargement obligatoire avant le départ et à la livraison (chiffrées, liens signés), code de livraison remis par le client ou son contact à l'arrivée |
| **Permis poids lourd** | Un chauffeur ne peut être validé sur un camion sans la catégorie exigée (C, CE) |
| **Réservation longue** | Déménagements et fret réservables jusqu'à 30 jours à l'avance ; prix négociable pour les gros transports |
| **Options de marque** | Déménagement et fret activables séparément pour chaque marque et chaque pays |

## 🧱 Architecture

```mermaid
flowchart LR
  P[📱 App passager<br/>Flutter] -- HTTPS + WebSocket --> API
  D[🏍️ App chauffeur<br/>Flutter] -- HTTPS + WebSocket --> API
  B[🖥️ Back-office<br/>React] -- HTTPS --> API
  T[🔗 Suivi partagé · commande WhatsApp<br/>pages web] --> API
  U[📟 Téléphone simple<br/>USSD · SMS] -- passerelle opérateur --> API
  subgraph Serveur["Serveur (Docker + Caddy HTTPS)"]
    API[API NestJS<br/>attribution · tarifs · paiements · sécurité<br/>services de proximité · planificateur]
    API --> PG[(PostgreSQL)]
    API --> R[(Redis<br/>positions GEO · verrous · temps réel)]
  end
  API -- webhooks signés par marque --> MM[💳 Mobile money et carte<br/>Airtel · Moov Flooz · Zamani · Wave<br/>iPayMoney · Moneroo · FedaPay]
  API --> AT[📶 Recharges crédit / data]
  API --> SMS[✉️ SMS / appels masqués]
  API --> FCM[🔔 Notifications push]
```

```
sondaa/
├── backend/   API NestJS + PostgreSQL + Redis + temps réel Socket.IO
├── admin/     Back-office React (tableau de bord, carte en direct, chauffeurs, tarifs, marques…)
├── mobile/    Apps Flutter : packages/sondaa_core (partagé), apps/passenger, apps/driver
├── brand/     Logos, icônes, favicons, images de partage
├── docs/      Captures d'écran (régénérées sur les données de démonstration)
├── deploy/    Production : install.sh (tout-en-un), compose, Caddy, scripts (déploiement, retour arrière, sauvegardes)
├── .github/   CI, déploiement continu, surveillance, apps Android et iOS (TestFlight), Dependabot
├── Makefile   Raccourcis (make aide)
```

## 🚀 Démarrage local

Prérequis : Node 22, PostgreSQL 16, Redis 7, Flutter 3.22 ou plus.

```bash
# 1. API
cd backend
cp .env.example .env       # pour le local : NODE_ENV=development, OTP_DEV_FIXED_CODE=123456, PAYMENTS_MOCK=true, SMS_PROVIDER=console, ROUTING_PROVIDER=haversine
npm install && npm run build
npm run seed               # crée le schéma, la marque Sondaa Niger (Niamey) et le superadmin
npm start                  # API sur :3000, documentation interactive sur /docs

# 2. Test du parcours complet (dans un autre terminal)
npm run test:e2e

# 3. Back-office
cd ../admin && npm install && npm run dev    # http://localhost:5173

# 4. Apps mobiles : voir mobile/README.md
```

Compte de développement : `admin@sondaa.local` / `ChangezMoi2026!` (à remplacer via `SEED_SUPERADMIN_*`).

### Données de démonstration

- **Démo** : `npm run seed:demo` charge 24 chauffeurs en ligne et 14 jours d’activité, pour les présentations ; `npm run seed:demo -- --clear` retire tout.
- **Démo des services de proximité** : `npm run demo:services`, API lancée avec `OTP_DEV_FIXED_CODE=123456 PAYMENTS_MOCK=true AUTO_PAYOUT_MAX=30000`, **avant** `seed:demo`. Le script crée une boutique WhatsApp et ses commandes, des livraisons payées à la livraison et des reversements dans tous les états, le gaz livré, un colis en point relais, Tabaski et un convoi. Il ajoute le transport scolaire, les cars et les colis par car, la bourse de fret avec un camion suivi hors réseau (Cotonou–Niamey), une tontine, la location-vente et les récompenses. Ce sont les données des captures du README.
- Ne jamais utiliser ces démos en production : les chauffeurs fictifs captent les vraies demandes.

## 🏷️ Ajouter une marque ou un pays (white label)

1. **Back-office → Marques → + Nouvelle marque** : identifiant (ex. `sondaa-sn`), pays, devise, indicatif, couleurs.
2. Ajoutez **villes et tarifs**, puis activez les **moyens de paiement** du pays (ex. Sénégal : Wave, Orange Money).
3. Compilez les apps avec `--dart-define=TENANT_SLUG=sondaa-sn` et le nom et l'icône de la marque (voir `mobile/README.md`).
4. Créez un compte **admin** pour l'équipe locale : elle ne verra que sa marque.

## 🌐 Mise en production

### ⚡ Installation tout-en-un

Un serveur Ubuntu neuf → Sondaa en ligne, en **une commande** (sécurisation du serveur, HTTPS, base de données, sauvegardes, données initiales, super-administrateur, préparation du déploiement continu) :

```bash
curl -fsSL https://raw.githubusercontent.com/optimiumnexusllc/Sondaa/main/deploy/install.sh -o install.sh
sudo bash install.sh
```

Serveur partagé avec d'autres SaaS ? L'outil **[vps](hebergement/README.md)** prépare le serveur, installe Sondaa, fait passer un site existant derrière un Caddy frontal commun et déploie toute autre application Docker Compose, avec contrôles et retour arrière automatiques :

```bash
curl -fsSL https://raw.githubusercontent.com/optimiumnexusllc/Sondaa/main/hebergement/installer.sh | sudo bash
vps preparer --email tech@sondaa.com
vps installer sondaa --api api.sondaa.com --admin admin.sondaa.com --admin-email admin@sondaa.com
```

### 🔁 Livraison continue

Ensuite, tout est automatique : tests → images Docker → analyse de sécurité → test de démarrage → **préproduction** à chaque push sur `main`, **production** à chaque tag `vX.Y.Z` après votre approbation. Un échec déclenche le retour automatique à la version précédente, et la plateforme est surveillée toutes les 15 minutes.

```bash
make release VERSION=v1.0.0               # publie une version (production après approbation)
make retour-arriere SERVER=deploy@IP      # revient à la version précédente en quelques secondes
```

Guide complet : **[DEPLOIEMENT.md](DEPLOIEMENT.md)**.

<details>
<summary>Essai local sur une seule machine, sans la chaîne automatisée</summary>

```bash
cp .env.example .env && cp backend/.env.example backend/.env   # remplir les deux
docker compose up -d --build
docker compose exec api node dist/database/seed.js
```
</details>

Caddy obtient les certificats HTTPS automatiquement pour `API_DOMAIN` et `ADMIN_DOMAIN`.

Pour des itinéraires précis sans coût par requête, installez **OSRM** sur les données OpenStreetMap d'Afrique de l'Ouest (Geofabrik), puis mettez `ROUTING_PROVIDER=osrm`. Sans OSRM, l'estimation à vol d'oiseau × 1,35 fonctionne mais reste moins précise.

### Mise en service

L'installateur génère le secret de la passerelle USSD/SMS et termine par un **bilan de mise en service** (`scripts/mise-en-service.sh`, ou `make mise-en-service`). Il vérifie :
- DNS, HTTPS et mode production ;
- SMS, moyens de paiement réellement configurés et clés de chiffrement ;
- quartiers, code USSD, données d'exemple à personnaliser ;
- sauvegardes et espace disque.

Il donne aussi les adresses à déclarer chez l'opérateur USSD, et sépare les points **bloquants** des points **conseillés**. Pendant une mise à jour, Caddy retient les requêtes jusqu'à 30 secondes au lieu de renvoyer une erreur.

Un serveur installé sous un ancien nom (HanyaGo ou Sonda) se bascule une fois : voir [DEPLOIEMENT.md](DEPLOIEMENT.md#passage-de-hanyago-ou-sonda-à-sondaa-serveur-déjà-installé).

## ✅ Avant le lancement au Niger : ce qui dépend de vous

Le code est prêt, mais ces éléments ne peuvent pas être fournis par le logiciel :

La plupart relèvent d'un expert dont l'appel à candidatures et le cahier des charges sont prêts : voir [`docs/EXPERTS.md`](docs/EXPERTS.md).

- [ ] **Société et autorisations** : immatriculation, statut d'exploitant de plateforme de transport, conditions imposées aux chauffeurs (permis, assurance, autorisation de transport). À valider avec un avocat local.
- [ ] **Données personnelles** : déclaration auprès de la HAPDP (Haute Autorité de Protection des Données à caractère Personnel du Niger, loi n° 2022-59). Politique de confidentialité et CGU à publier (URL à saisir dans Marques).
- [ ] **Marque** : recherche d'antériorité et dépôt à l'OAPI, nom de domaine.
- [ ] **Paiements** : compte marchand Airtel Money (Open API) et un agrégateur couvrant le Niger (iPayMoney pour Moov Money et Zamani Cash ; Moneroo ou FedaPay en secours pour Airtel Money et la carte). Clés à saisir dans **Back-office > Moyens de paiement > Connexions**, en mode test d'abord. **Vérifiez chaque intégration en bac à sable** : les champs d'API suivent la documentation publique des fournisseurs et peuvent varier selon votre contrat. Numéros marchands Zamani Cash et Flooz pour le paiement par code marchand.
- [ ] **Paiements, suite** : codes marchands Coris Money et Al Izza, compte Moneroo pour MyNita et Amanata. Les coordonnées des nouvelles zones (Kollo, Kouré, Karma, Balleyara, Dosso) sont approximatives : vérifiez-les dans **Back-office > Villes**. À Dosso, faites confirmer si les tricycles sont concernés par l'interdiction des motos.
- [ ] **WhatsApp** (facultatif) : compte WhatsApp Business (API Cloud de Meta) et modèle « authentication » approuvé, puis `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_ID`, `WHATSAPP_TEMPLATE`.
- [ ] **SMS** : compte SMS chez un opérateur nigérien ou un agrégateur (Africa's Talking, Twilio) avec un nom d'expéditeur validé.
- [ ] **Notifications push** : projet Firebase et clé de compte de service à déposer en secret Docker (voir `SECURITY.md`).
- [ ] **Serveur** : un VPS de 4 Go de RAM suffit au départ. Les sauvegardes de la base et des fichiers téléversés sont automatiques ; il reste à brancher un stockage distant chiffré (`backup-offsite.sh`) et à tester une restauration.
- [ ] **Stores** : compte Google Play (Android en priorité au Niger), compte Apple Developer (la CI envoie les apps iPhone sur TestFlight : voir `mobile/README.md`), captures et fiches, compte d'examen (`STORE_REVIEW_ACCOUNTS`).
- [ ] **Tarifs** : les tarifs de départ (colis à moto à partir de 500 FCFA, éco à 1 000, confort à 2 000) sont indicatifs. Calibrez-les sur le marché de Niamey.
- [ ] **Traductions en haoussa et en zarma** : faites traduire `mobile/i18n/haoussa-a-traduire.csv` et `zarma-a-traduire.csv` (59 phrases chacun), puis relire par un second locuteur natif.
- [ ] **Téléphonie** : numéro voix au Niger chez Africa's Talking ou Twilio pour les appels masqués (vérifiez la couverture des opérateurs nigériens et le prix par minute).
- [ ] **Vérification des permis** : procédure à convenir avec la direction des transports terrestres (courrier, registre, convention d'accès).
- [ ] **Hébergement** : choisir l'hébergeur (voir CONFIANCE-ET-SOUVERAINETE.md) et déclarer les éventuels transferts hors du Niger à la HAPDP.
- [ ] **Recette terrain** : testez avec 10 à 20 chauffeurs pendant 2 semaines avant l'ouverture au public.

## 📈 Montée en charge (plus tard)

- Plusieurs instances de l'API : l'attribution, les limites de débit et le temps réel (adaptateur Redis de Socket.IO) sont déjà partagés par Redis. Il reste à déplacer les minuteurs d'offres dans une file (BullMQ).
- Documents : remplacer le stockage disque par un stockage objet (S3, R2) dans `FilesService`.

## 🧪 Tests

`npm run test:e2e` lance **64 tests unitaires** puis **19 suites de bout en bout** sur une vraie base PostgreSQL et un vrai Redis, l'API redémarrée entre chaque suite : **746 vérifications réussies** au 17 décembre 2026. La CI les rejoue à chaque modification, avec l'analyse et les tests des apps Flutter.

| Suite | Vérif. | Ce qu'elle prouve |
|---|---:|---|
| `e2e-ride-flow.js` | 22 | Course complète : marque, connexion par code, validation du chauffeur, devis, offre en temps réel, mauvais code de démarrage refusé, suivi GPS, paiement en espèces et Airtel Money, lien de suivi |
| `e2e-features.js` | 30 | Prix négocié à deux chauffeurs, messagerie, forfait sans commission, parrainage, pourboire, colis avec code, course pour un proche, réservation, filtre destination, arrêt anormal |
| `e2e-hardening.js` | 14 | Robustesse : suivi réservé aux bonnes personnes, sessions révocables, reprise des recherches après redémarrage, chauffeurs fantômes |
| `e2e-fraud.js` | 17 | Fraude SMS et course, faux GPS, solde minimum, verrouillage, notifications push réellement signées |
| `e2e-security.js` | 21 | Double authentification, jetons à usage unique, documents chiffrés, limites de débit |
| `e2e-trust.js` | 39 | Appels masqués, selfies, permis vérifiés, « passager absent », contestations, export pour les autorités |
| `e2e-logistics.js` | 25 | Déménagement et fret : capacité, prix détaillé, photos de chargement, permis poids lourd |
| `e2e-cod.js` | 18 | Paiement à la livraison : écritures, frais, reversements commerçants |
| `e2e-v9.js` | 102 | Services de proximité : USSD, SMS, liens WhatsApp, relais, école, convois, cars, colis par car, fret hors réseau, tontine, location-vente |
| `e2e-auto.js` | 23 | Envois automatiques, plafonds, rapprochement, surveillance des camions silencieux |
| `e2e-payments.js` | 40 | Paramétrage des paiements : secrets masqués, webhook signé par marque, code marchand de bout en bout, secours, santé |
| `e2e-audit.js` | 35 | Non-régression de l'audit de sécurité : cloisonnement des marques (aussi parcs et prospects), champs protégés, retraits simultanés, codes bloqués après 5 erreurs, racine de l'API sans détail sensible, compte d'examen des boutiques limité à son numéro et sans retrait |
| `e2e-workflows.js` | 43 | Dossier chauffeur et refus motivés, candidatures partenaires, portail des parcs, webhooks sortants |
| `e2e-partner-tools.js` | 70 | Code d'invitation des parcs (essais et changements limités), prospects (import, invitation, STOP définitif, rattachement), brouillons créés à la validation, offres de véhicules et contrats aux montants vus par le chauffeur |
| `e2e-shops.js` | 80 | Restauration et vitrine : brouillon à la validation, menu et options, prix recalculés, pause et horaires, acceptation unique sous concurrence, refus, expiration, livreur lancé à la fin de la préparation, une seule course par commande, code de retrait au comptoir, pas de « passager absent », course perdue relancée, commerce crédité, stock disputé, numéro du client jamais montré, cloisonnement |
| `e2e-rbac.js` | 45 | Rôles et permissions de l'équipe : rôles personnalisés par marque, permission vérifiée sur chaque route, refus par défaut, pas d'escalade de droits, effet immédiat d'un changement de rôle, blocage et réinitialisations, cloisonnement, journal sans mot de passe, blocage d'un membre par la liste des clients refusé, création concurrente |
| `e2e-rides.js` | 32 | Voitures autour du client, chauffeur prioritaire, attente au départ, annulation équitable, commandes en chaîne, même compte client et chauffeur |
| `e2e-niger.js` | 52 | Réglages réels du Niger : pas de moto-taxi ni de moto vers Dosso, aucune espèce, USSD et SMS avec choix du mobile money, colis payé par le destinataire, séquestre, anciens identifiants `hanyago-ne` et `sonda-ne` toujours acceptés |
| `e2e-acces.js` | 38 | Accès à l'API : app absente, trop ancienne ou mauvaise app refusée (426) à la connexion, au renouvellement et sur chaque appel ; chauffeur dans l'app client ; back-office non concerné ; session web bornée à 12 h même renouvelée, jeton d'accès compris ; compte de l'équipe ou d'un parc jamais ouvert par code SMS ; jetons non signés, d'une autre clé, sans émetteur ou d'un autre algorithme refusés ; changement de clé sans déconnexion ; temps réel sans jeton dans l'adresse |

Les tests unitaires couvrent le classement des chauffeurs, la fiabilité du client, les signatures de webhook, les montants, les envois ambigus, les domaines autorisés, le masquage du journal, le code de connexion WhatsApp, les adresses des webhooks sortants, les codes devinés en parallèle, le dossier chauffeur, les horaires des commerces (plages de nuit, fuseau de la marque), les options des plats, la permission déclarée sur chaque route de l'équipe, les comptes d'examen des boutiques, l'en-tête des apps et les versions minimales, la durée des sessions web et le changement de clé des jetons. Pour accélérer le test d'arrêt anormal, lancez l'API avec `LONG_STOP_MINUTES=0.05`.

## 🗂️ Historique

Toutes les versions, de la première course aux audits de sécurité et au passage à Sondaa : **[CHANGELOG.md](CHANGELOG.md)**.

## 🤝 Skills et experts

Le dossier [`.claude/skills/`](.claude/skills) contient huit guides de travail. Claude les lit avant d'intervenir dans le domaine concerné :

| Skill | Domaine |
|---|---|
| `conventions-plateforme` | organisation, publication, portage entre TaaGo et Sondaa |
| `paiements-mobile-money` | fournisseurs, webhooks, envois d'argent |
| `cloisonnement-multimarque` | marques, rôles, endpoints du back-office |
| `integrite-argent` | soldes, cagnottes, avances, concurrence |
| `donnees-personnelles-mali-niger` | APDP (Mali), HAPDP (Niger), notifications |
| `mobile-flutter-terrain` | apps Android et iPhone pour le terrain |
| `exploitation-production` | déploiement, sauvegardes, incidents |
| `tests-non-regression` | suites de tests, compteurs, preuves |

Les vérifications qui demandent une personne qualifiée (test d'intrusion, juriste, recette des paiements, réglementation, exploitation, mobile, UX terrain, fraude, comptabilité) sont décrites dans [`docs/EXPERTS.md`](docs/EXPERTS.md).

## 🛣️ Le nom et la marque sœur

- **Sondaa** (anciennement HanyaGo, puis Sonda) : *sõnda* veut dire « maintenant, à l'instant » en zarma, et *sõnda-sõnda* « tout de suite » ; le *a* doublé allonge la voyelle comme à l'oral et rend le nom plus distinctif. Un nom court, qui se dit sans peine en français, en haoussa et en zarma ; SONDAA = 18/9 en numérologie pythagoricienne (Sonda valait 17/8, comme TaaGo). Détails et vérifications à faire : [NOM-ET-NUMEROLOGIE.md](NOM-ET-NUMEROLOGIE.md).
- **Marque sœur** : [TaaGo](https://github.com/optimiumnexusllc/TaaGo), la même plateforme au Mali. Toute correction se porte de l'une à l'autre.

---

<p align="center"><sub>Code original · Sondaa · Afrique de l'Ouest · OPTIMIUM NEXUS LLC</sub></p>
