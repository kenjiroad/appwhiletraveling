# Journal de bord — chaque étape, dans l'ordre

On ajoute une ligne à chaque étape franchie. Le plus récent en bas.

## Étape 1 — Étude de marché ✅ (22/10/2026)
Analyse des classements US et des apps qui montent. 7 candidates comparées.
**Choix : refaire Ladder (musculation coachée en équipes) pour la France.**
→ Détails : [01-etude-de-marche.md](01-etude-de-marche.md)

## Étape 2 — Critères d'une bonne app ✅ (22/10/2026)
20 critères (idée, produit, lancement) + chiffres repères à viser.
→ Détails : [02-criteres-bonne-app.md](02-criteres-bonne-app.md)

## Étape 3 — Stack technique ✅ (22/10/2026)
Expo (React Native) + Supabase (UE) + RevenueCat + PostHog + Sentry.
Projet Expo SDK 58 créé dans `app/`, nom de travail **Cordée**, bundle id `fr.cordee.app`.
→ Détails : [03-stack-technique.md](03-stack-technique.md)

## Étape 4 — Feuille de route ✅ (22/10/2026)
Plan en 5 phases, de la validation au lancement (~12 semaines).
→ Détails : [04-feuille-de-route.md](04-feuille-de-route.md)

## Étape 5 — Changement de cap : apps qui se distribuent seules ✅ (22/10/2026)
Nouvelle règle : pas besoin de contacter qui que ce soit (pas de coachs). La distribution passe par
l'organique (slideshows TikTok faceless), puis par la pub ; les influenceurs viendront en phase 2.
Cordée est mise en pause. 5 nouvelles idées notées.
**Recommandation : app alternance IA** (modèle Sprout). Plan B : coach muscu IA gamifié (modèle Stronger).
→ Détails : [05-nouvelles-idees.md](05-nouvelles-idees.md)

## Étape 6 — Veille sur X ✅ (22/10/2026)
6 leçons des créateurs d'apps sur X (contenu > code, copier les gagnants, V1 en 7–14 jours, volume de
slideshows, agents IA pour le contenu, clipping payé à la vue = distribution sans contacter personne).
4 nouvelles idées notées. Recommandation inchangée : **app alternance IA** ; option fun : **app couple**.
→ Détails : [06-veille-x.md](06-veille-x.md)

## Étape 7 — App en 1 jour : « Ménage » ✅ (22/10/2026)
Nouveau cahier des charges : l'app doit se coder en 1 jour, être fun, gagner de l'argent vite et ne dépendre de personne.
Choix : **nettoyeur de photos par swipe** (modèle Swipewipe, racheté par le français MWM).
V1 codée : onboarding, liste des mois, swipe, suppression, partage du score, paywall (paiement factice).
TypeScript, lint et compilation iOS OK. Reste à faire : test sur iPhone, compte Apple, RevenueCat, publication.
→ Détails : [07-app-en-1-jour.md](07-app-en-1-jour.md)

> Ménage a été abandonnée (idée pas assez forte) : son code reste dans l'historique git.

## Étape 8 — Partir de la douleur, viser un démarrage rapide ✅ (22/10/2026)
Analyse des douleurs des Français et des apps **récentes** qui ont démarré vite (Starter Story).
Catégorie retenue : **discipline avec preuve physique vérifiée par l'IA**.
→ Détails : [08-recherche-douleurs-et-choix.md](08-recherche-douleurs-et-choix.md)

## Étape 9 — Debout V1 ✅ (22/10/2026)
Réveil qui ne s'arrête qu'avec des pompes ou des squats comptés par la caméra (Apple Vision, sur le téléphone).
Onboarding, accueil, défi caméra, série, partage, paywall (factice). Mode démo dans Expo Go.
Le Swift n'est pas encore compilé (pas de Mac ici) : ce sera fait au premier build EAS.
→ Détails : [09-debout-v1.md](09-debout-v1.md)

## Étape 10 — Nouvelle DA + gamification ✅ (22/10/2026)
Refonte complète : style néon/Bricolage Grotesque, XP, 8 rangs d'évolution (😴 → 👑), écran « ÉVOLUTION ! »,
ligue hebdo avec podium (joueurs fictifs en attendant les comptes), onglets Réveil / Ligue / Évolution.
→ Détails : [10-direction-artistique.md](10-direction-artistique.md)

## Étape 11 — Design & marketing, méthode Floup ✅ (22/10/2026)
Méthode du skill design-marketing (exemple Floup) appliquée à Debout : réflexion produit/marketing,
audit de la DA face à la recette premium, plan de DA (signature « l'aube », mascotte qui évolue),
livrables prévus (planche de maquettes, dossier produit avec PRD léger), CLAUDE.md du projet.
→ Détails : [11-design-marketing-debout.md](11-design-marketing-debout.md)

## Étape 12 — DA premium « Aube » + animations ✅ (22/10/2026)
La DA néon « faisait trop Discord » : passage à la DA premium. Signature « l'aube » (le ciel se lève
pendant le défi), niveaux en soleils levants, verre dépoli, serif italique, pilule flottante, animations partout.
→ Détails : [12-da-aube.md](12-da-aube.md)

## Étape 13 — La mascotte ✅ (22/10/2026)
Marmotte 3D (piste A) générée avec Higgsfield : 8 niveaux d'évolution + 6 poses, détourées et intégrées
partout dans l'app avec des animations (respire, saute à chaque pompe, silhouettes mystère).
→ Détails : [13-mascotte.md](13-mascotte.md)

## Étape 14 — DA validée par Kenji ✅ (22/10/2026)
DA « Aube » + mascotte validées. On passe à la technique.

## Carnet de bord + finances ✅ (22/10/2026)
Page « jour par jour » + tout ce que l'app coûte (Apple 99 €/an payé, 46 crédits Higgsfield ≈ 2,30 $, outils 100 € + 59 $ par mois).
→ Détails : [14-carnet-de-bord.md](14-carnet-de-bord.md)

## Comptes + vraie ligue — code prêt ✅ (22/10/2026)
Supabase : compte anonyme créé au lancement, séances envoyées (avec renvoi si hors ligne), vraie ligue de la semaine.
Sans fichier `app/.env`, l'app reste en mode démo comme avant. Reste à Kenji : créer le projet Supabase (10 min).
→ Détails : [15-comptes-et-ligue.md](15-comptes-et-ligue.md)

## Vrai réveil (AlarmKit) — code prêt ✅ (22/10/2026)
Sur iOS 26, Debout sonne comme l'app Horloge, même en silencieux. « Mes pompes » ouvre le défi ;
« Arrêter » ne coupe que 2 minutes. Notifications gardées en secours. À tester au premier build.
→ Détails : [16-reveil-alarmkit.md](16-reveil-alarmkit.md)

## Abonnements (RevenueCat) — code prêt ✅ (26/10/2026)
Vrais achats via RevenueCat : prix de l'App Store, achat, restauration, lien avec le compte Supabase.
Sans clé, achats factices comme avant. Reste à Kenji : App Store Connect + RevenueCat (voir doc).
Décision : paywall obligatoire (essai 3 jours puis abonnement, comme Erly).
→ Détails : [17-abonnements-revenuecat.md](17-abonnements-revenuecat.md)

## Mises à jour automatiques — configuré ✅ (28/10/2026)
iPhone enregistré, premier build lancé. Expo relié au projet (`e3e7b9e6-…`) : chaque envoi sur GitHub
devient une mise à jour à distance, ou un nouveau build si le code natif change. Reste à Kenji : relier GitHub sur expo.dev.
→ Détails : [18-mises-a-jour-automatiques.md](18-mises-a-jour-automatiques.md)

## Premier test sur iPhone + corrections ✅ (28/10/2026)
Build réussi (le Swift compile). Retours de Kenji corrigés : retour arrière dans l'onboarding, roue iOS pour l'heure,
diagnostic + test du réveil, pompes comptées aussi de face.
→ Détails : [20-retours-premier-test.md](20-retours-premier-test.md)

## Rétention + marmotte de nuit — code prêt ✅ (29/10/2026)
Joker de série, story à partager, « Toujours debout ? », sortie de secours, rappel du coucher et Activité en direct
(la marmotte qui dort sur l'écran verrouillé avec le compte à rebours). Écran toujours allumé pendant le défi.
Blocage des apps : étape 3.
→ Détails : [21-retention-et-nuit.md](21-retention-et-nuit.md)

## Marmotte qui avance (façon Uber) + rappel « réveil de demain » — code prêt ✅ (01/11/2026)
Nouveau design de l'écran verrouillé, la marmotte avance le long de la nuit grâce au serveur (toutes les 10 min),
notification du soir « Demain : réveil à 07:00 ». Reste à brancher : Supabase + nouvelle clé de push.
→ Détails : [22-marmotte-qui-avance.md](22-marmotte-qui-avance.md)

## Logo de l'app ✅ (01/11/2026)
Piste C (la marmotte qui se réveille, un œil ouvert) choisie par Kenji, refaite avec notre marmotte : icône, badge
de l'écran verrouillé, écran de démarrage.
→ Détails : [13-mascotte.md](13-mascotte.md)

## Préparation App Store ✅ (04/11/2026)
Réveil validé par Kenji (il sonne, ne s'arrête qu'avec les pompes). Décisions : payant, 1 semaine gratuite, vraie
ligue Supabase, nom « Debout ». Kit App Store (textes, questionnaires, 5 captures 6,9", page légale), liens légaux
dans le paywall, « Supprimer mon compte ».
→ Détails : [23-app-store.md](23-app-store.md)

## Passe design (skills Impeccable + Emil Kowalski) + pompes fantômes ✅ (04/11/2026)
Skills installés dans `.claude/skills/`. Audit complet (`24-audit-design.md`) ; les 6 corrections prioritaires sont
faites (animations, victoire, paywall, clavier, contrastes, mode sombre). Comptage : les mains doivent rester au sol.
→ Détails : [24-audit-design.md](24-audit-design.md)

## Abonnements, RevenueCat et build App Store ✅ (06/11/2026)
Abonnements créés chez Apple (29,99 €/an avec 1 semaine gratuite, 7,99 €/mois), RevenueCat relié (clé d'achat,
produits, accès `debout_pro`, offre `default`), clé `appl_…` sur expo.dev, Apple Team ID ajouté. Premier build
« production » réussi (extension de l'écran verrouillé comprise) et envoyé sur App Store Connect.
→ Détails : [17-abonnements-revenuecat.md](17-abonnements-revenuecat.md), [23-app-store.md](23-app-store.md)

## Premier test TestFlight + corrections ✅ (16/11/2026)
L'offre « 1 semaine gratuite » manquait chez Apple : créée (175 pays). Pompes plus comptées depuis le 04/11 : la
vérification « mains immobiles » refusait tout dès que l'IA perdait une main ; chaque main est maintenant suivie à
part, et le téléphone qui bouge est détecté par le gyroscope. Le test « réveil dans 1 minute » était effacé en
revenant à l'accueil : corrigé. Nouveau build nécessaire.
Build 5 testé le 17/11 : les pompes sont comptées et le réveil de test sonne ✅.

## Envoi à Apple ✅ (18/11/2026)
Après la grosse panne Apple du 17/11 (connexion impossible pour tout le monde), fiche complétée : captures 6,3"
ajoutées (Apple les exige maintenant), textes, contact, confidentialité (4 types de données, sans pistage), nom du
groupe d'abonnements. Version 1.0 (build 5) + abonnements envoyés : « En attente de vérification ».
Le Mensuel était parti dans un envoi à part : version retirée puis renvoyée avec les 4 éléments ensemble.

## L'histoire de Debout + les designs ✅ (18/11/2026)
Le parcours complet, de l'idée à l'envoi chez Apple, en 10 chapitres, avec les citations de Kenji, les leçons et des
idées de contenus. Planche « évolution du design » (premier jet → néon → Aube → version finale).
→ Détails : [25-histoire-de-debout.md](25-histoire-de-debout.md), image `design/evolution-design.png`

## Skill « histoire-du-projet » ✅ (18/11/2026)
Pour chaque nouveau projet : un carnet d'histoire tenu à jour dès le jour 1, et à la demande l'histoire complète en .md
(chapitres, vraies phrases, chiffres réels, leçons, idées de contenus) + la planche avant / après des designs.
→ `.claude/skills/histoire-du-projet/` (à installer aussi dans le profil Claude pour tous les projets)

## Debout accepté par Apple 🎉 (19/11/2026)
Vérification passée du premier coup : version 1.0 « Prête pour la distribution », publiée automatiquement sur
l'App Store (France, Belgique, Suisse, Luxembourg, Canada). 28 jours après la première idée.

## Bilan à un mois ✅ (16/12/2026)
13 comptes, 11 onboardings, 3 personnes ont utilisé l'app (Stachmou : 15 matins), 0 abonné, personne d'actif depuis le
07/12. Les inconnus s'arrêtent tous au paywall. Proposition : premier défi offert avant de payer + contenu quotidien.
→ Détails : [26-bilan-un-mois.md](26-bilan-un-mois.md)

## Freemium ✅ code prêt (16/12/2026)
Réveil et pompes gratuits pour toujours ; Debout Pro = ligue complète, squats, marmotte de nuit. Paywall une fois après
l'onboarding, toujours refermable, et cadenas sur les fonctions Pro. Mise à jour à distance (même empreinte que le build 5),
publiée par Kenji le 20/12.
→ Détails : [17-abonnements-revenuecat.md](17-abonnements-revenuecat.md), textes App Store : [23-app-store.md](23-app-store.md) §9

## Analyse du concurrent BedOut ✅ (21/12/2026)
Sorti en avril, ≈ 900 notes, vendu dans le monde entier, créateur qui se filme, presse, missions faciles, mises à jour
fréquentes. Leçon pour Debout : le contenu du créateur et un ambassadeur avant tout.
→ Détails : [27-concurrent-bedout.md](27-concurrent-bedout.md)

## Test vidéo d'une semaine — préparé ✅ (21/12/2026)
Plan de 14 publications (22–28/12) sur 2 comptes, 3 carrousels prêts dans la DA « Aube », liste de tournage pour Kenji.
→ Détails : [28-test-videos-une-semaine.md](28-test-videos-une-semaine.md)

## Onboarding de BedOut analysé ✅ (21/12/2026)
≈ 35 écrans : questions et miroir, **essai des pompes en vrai avant le paywall**, note demandée après la victoire, choix de la sonnerie, engagement, paywall qui rassure (frise de l'essai). Proposition pour Debout : nouvel onboarding de 16 écrans + 8 sonneries, dans un **build 6** (une mise à jour à distance n'atteint pas le 1er lancement). En attente du feu vert de Kenji.
→ Détails : [29-onboarding-bedout.md](29-onboarding-bedout.md)

## Build 6 codé : nouvel onboarding, paywall obligatoire, 8 sonneries ✅ (21/12/2026)
Feu vert de Kenji. 18 écrans (texte mot par mot, miroir calculé, **5 pompes en vrai avant de payer**, note après la
victoire, sonnerie, « Je m'engage » à maintenir), puis paywall **non refermable** pour les nouveaux (frise de la semaine
gratuite + rappel réel à J-2). Les anciens gardent le gratuit. Prix inchangés (29,99 €/an + 7 jours, 7,99 €/mois).
Version 1.1.0. Build EAS n° 8 réussi et envoyé à TestFlight le 21/12 (le n° 7 avait échoué : import ActivityKit manquant). Reste : tester dans TestFlight.
→ Détails : [30-build-6-onboarding-paywall.md](30-build-6-onboarding-paywall.md)

## Vérification légale (vidéo « 375 000 € ») ✅ (27/12/2026)
4 points sur 6 bons (âge, polices, pas de replay, pas d'e-mails). À corriger : bouton « Résilier » dans l'app,
bloc « Mentions légales » sur la page légale (infos de Kenji nécessaires).
→ Détails : [31-conformite-legale.md](31-conformite-legale.md)

## Point à J+6 du freemium ✅ (26/12/2026)
17 comptes (+4 depuis le 16/12). Les 4 nouveaux (après la vidéo) ont fait 8 défis et 110 pompes ; FJ en a fait 5 et revient.
Aucun ancien utilisateur n'est revenu. 9 personnes vues par RevenueCat depuis le 20/12 mais 4 profils seulement. 2 essais
en cours (fin le 28/12), 0 payant. Robot « Garder Supabase éveillé » : secret GitHub ajouté par Kenji le 27/12, il passe au vert ✅.
→ Détails : [26-bilan-un-mois.md](26-bilan-un-mois.md)

## 🎉 Premier client payant ✅ (28/12/2026)
L'essai lancé le 21/12 en Martinique est devenu un abonnement annuel à 29,99 € (renouvellement automatique actif).
Environ 19,80 $ pour Kenji après les taxes et la part d'Apple (30 % sans le Small Business Program). Les 2 autres essais
(France le 21/12, Suisse le 23/12) ont été annulés. 66 personnes vues par RevenueCat, dont 13 depuis le 21/12.
→ Détails : [26-bilan-un-mois.md](26-bilan-un-mois.md)

## Aperçu de l'onboarding pour tester le build 6 ✅ (28/12/2026)
Kenji ne voyait pas le nouvel onboarding dans TestFlight, même après avoir réinstallé : les données de Debout sont dans le
trousseau de l'iPhone, qui survit à la suppression de l'app. Ajout d'un appui long sur le titre « Réglages » qui rejoue
l'onboarding sans rien enregistrer, puis montre le paywall des nouveaux. Publié au build 6 par mise à jour à distance.
→ Détails : [30-build-6-onboarding-paywall.md](30-build-6-onboarding-paywall.md)

## Étape 15 — Compte Apple Developer + premier build EAS (à faire)

## Analyse des concurrents — faite ✅ (28/10/2026)
Erly, Alarmy, BedOut (français), Clucky, Risly, PushClock, Gym Clock, IronWake… + Duolingo, Finch, Opal, Fabulous, Ladder.
À proposer à Kenji (rien de lancé) : joker de série, carte de partage en image, sortie de secours, vérif après réveil, rappel du coucher.
→ Détails : [19-concurrents.md](19-concurrents.md)
