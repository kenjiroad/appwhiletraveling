# À faire — Kenji

Ta liste perso, dans l'ordre. Je la mets à jour à chaque étape.

## 🚀 Lancement App Store (depuis le 04/11)

- [x] Le réveil sonne et ne s'arrête qu'avec les pompes ✅ 04/11
- [x] App Store Connect → Business : accord « Applications payantes », banque (Revolut), W-8BEN, statut de commerçant DSA ✅ 04/11
- [x] App créée : « Debout – Réveil sportif », `fr.debout.app`, SKU `debout` ✅ 04/11
- [x] Abonnements créés ✅ 05/11 : `debout_pro_yearly` 29,99 €/an + offre gratuite **1 semaine**,
      `debout_pro_monthly` 7,99 €/mois, capture du paywall pour Apple. Ils partiront **avec la 1re version**
      (page de la version → « Achats intégrés et abonnements »), pas tout seuls.
- [x] RevenueCat ✅ 06/11 : projet Debout, app `fr.debout.app`, clé d'achat Apple, 2 produits, accès `debout_pro`
- [x] RevenueCat : offre `default` (Annual et Monthly) + clé `appl_…` dans expo.dev ✅ 06/11
- [x] Apple Team ID donné à Claude ✅ 06/11 (mis dans `app.json`)
- [x] Supabase : projet « Debout App » créé, SQL lancé, connexion anonyme activée ✅ 04/11
- [x] 2 variables Supabase dans expo.dev ✅ 04/11 (`EXPO_PUBLIC_SUPABASE_ANON_KEY` = la *publishable key*)
- [x] Page légale en ligne : `https://debout-app.netlify.app` ✅ (vérifiée le 06/11)
- [x] Build Store réussi et envoyé chez Apple ✅ 06/11 (`npx eas-cli build --profile production --platform ios --auto-submit`)
- [x] Offre « 1 semaine gratuite » de l'annuel créée chez Apple (175 pays, sans fin) ✅ 16/11 — elle manquait :
      le paywall de TestFlight ne l'affichait pas
- [x] App installée avec TestFlight (groupe « Team (Expo) ») ✅ 16/11. En test, prix en $ = pays du compte Apple.
- [x] 1er test TestFlight (16/11) : pompes pas comptées ❌, réveil test pas sonné ❌ → corrigés par Claude
      (voir le journal du 16/11). Il faut un **nouveau build** (le comptage est du code iPhone).
- [x] Nouveau build (comptage + test du réveil corrigés) réussi et envoyé chez Apple ✅ 16/11
- [x] TestFlight (build 5) : pompes comptées ✅, réveil de test qui sonne ✅ (17/11)
- [ ] « Bonne nuit 🌙 » : rien sur l'écran verrouillé → dire à Claude si le bouton a été touché et le message affiché
      (Réglages iPhone → Debout → Activités en direct : activé ?)
- [x] Fiche App Store remplie (captures 6,9" + 6,3" dans `design/app-store/`), confidentialité, groupe « Debout Pro » nommé
- [x] **Envoyé à Apple** ✅ 18/11 : version 1.0 (build 5) « En attente de vérification »
- [x] Le Mensuel était resté à part : version retirée puis **renvoyée avec les 4** (version 1.0, groupe, Annuel,
      Mensuel) ✅ 18/11
- [x] **Debout accepté par Apple** ✅ 19/11 : « 1.0 Prête pour la distribution » → en ligne sur l'App Store
      (lien : https://apps.apple.com/fr/app/id6830811515 — peut mettre quelques heures à apparaître dans la recherche)
- [ ] Télécharger Debout depuis le vrai App Store et vérifier que les abonnements sont « Approuvés »
- [x] **Supabase en pause** (19/11 ; le plan gratuit met en pause un projet sans activité pendant 7 jours) :
      cliquer **Resume project** ✅ (projet actif). Option choisie : le « ping » quotidien (fichier `.github/workflows/supabase-reveil.yml`)
- [x] Ping : GitHub → Settings → Secrets and variables → Actions → New repository secret →
      `SUPABASE_PUBLISHABLE_KEY` = la publishable key de Supabase ; puis Actions → « Garder Supabase éveillé » → Run workflow
      ✅ 27/12 : secret ajouté, le robot passe au vert (Supabase répond 200)
- [x] Supabase → SQL Editor → `0004_droits.sql` → Run ✅ 19/11
- [x] expo.dev → `EXPO_PUBLIC_SUPABASE_URL` corrigée ✅ 19/11
- [x] Mise à jour à distance publiée ✅ 19/11 : les journaux Supabase montrent compte, pseudo, séances et ligue OK (12:11)
- [x] Accès à vie pour Kenji (RevenueCat → Grant `debout_pro` Lifetime) ✅ 19/11
- [ ] ⚠️ Annuler le **vrai essai** lancé sur l'App Store (Réglages → ton nom → Abonnements → Debout → Annuler),
      sinon 29,99 € prélevés le 26/11
- [x] Ligue pour tous (`0005_ligue_pour_tous.sql` lancé dans Supabase) ✅ 19/11
- [ ] Accès à vie pour Lucho et Tess : ils rouvrent l'app (Supabase réveillé) → leurs pseudos apparaissent dans
      `profiles` → RevenueCat → Customers → Grant `debout_pro` Lifetime

## 🎬 Test vidéo (22–28/12) — voir [28-test-videos-une-semaine.md](28-test-videos-une-semaine.md)

- [ ] Créer les comptes `debout.matin` et `la.marmotte.debout` (TikTok + Instagram)
- [ ] Publier C1 lundi 22/12 (carrousel prêt dans `design/videos-test/carrousels/`)
- [ ] Séance de tournage (1 h, liste dans le doc 28) → dossier Google Drive « Debout vidéos »
- [x] Accès RevenueCat en lecture pour Claude ✅ 21/12 (vérifié : 2 essais en cours, 36 nouveaux clients sur 28 jours)
- [ ] Supprimer l'ancienne clé secrète **V1** dans RevenueCat → API keys (elle a souvent tous les droits)
- [x] Build 6 décidé ✅ 21/12 : nouvel onboarding + 8 sonneries + paywall obligatoire pour les nouveaux (doc 30)

## 📱 Build 6 (version 1.1.0) — voir [30-build-6-onboarding-paywall.md](30-build-6-onboarding-paywall.md)

- [x] Build 6 (version 1.1.0, numéro 8) construit par Claude et envoyé à TestFlight ✅ 21/12
- [x] Le jeton Expo est rangé dans l'environnement Claude (api.expo.dev) : Claude peut lancer les builds lui-même
- [ ] TestFlight : ouvrir l'app, la fermer complètement, la rouvrir (pour recevoir la mise à jour du 28/12), puis
      **Réglages → appui long (2 s) sur le titre « Réglages »** : l'onboarding se rejoue en aperçu, sans rien
      enregistrer. Tout parcourir : l'essai des 5 pompes, la sonnerie, « Je m'engage », le paywall avec les vrais prix.
      (Désinstaller ne suffit pas : Debout range ses données dans le trousseau de l'iPhone, qui n'est pas effacé.)
- [ ] Écouter les 8 sonneries (Réglages de l'app) et me dire si un son est à refaire
- [ ] Bouton « Tester dans 1 min » : vérifier que le réveil sonne avec la sonnerie choisie
- [ ] Mentions légales (doc 31) : donner à Claude ton adresse, un contact direct (téléphone ou formulaire) et ton statut/SIRET,
      ou les écrire toi-même dans `docs/legal/index.html`
- [ ] App Store Connect → nouvelle version **1.1** → textes du doc 23 §10 → envoyer à Apple

## 🆓 Passage au freemium (16/12)

- [x] Nouveau ZIP + `npm install` ✅ 20/12
- [x] Mise à jour à distance « Freemium » publiée ✅ 20/12
- [ ] App Store Connect → iOS 1.0 → **Texte promotionnel** : le nouveau texte de `23-app-store.md` §9
- [ ] Écrire à Stachmou et à 2-3 personnes bloquées au paywall (Jean, Ethan, Youyou…) : « l'app est gratuite maintenant »
- [x] GitHub → Settings → Secrets → `SUPABASE_PUBLISHABLE_KEY` ✅ 27/12 (le ping passe au vert)

## Maintenant : l'app sur ton iPhone

- [x] **Enregistrer l’iPhone (QR code n°1)** ✅ 28/10 : dans le dossier `app`, `npx eas-cli device:create` → **Website**
      → scanner avec l'appareil photo → Safari → **Download Provisioning Profile** → **Autoriser** →
      Réglages → **Profil téléchargé** → **Installer** (attendre l'heure de sécurité si demandée).
- [x] **Premier build (QR code n°2)** ✅ 28/10 — réussi, app installée : `npx eas-cli build --profile preview --platform ios` → **Y** à tout →
      20 min → scanner le QR code → **Installer**. Raté ? expo.dev → projet debout → **Builds**.
- [x] Mode développeur activé ✅ 28/10
- [x] Premier test fait ✅ 28/10 (retours corrigés : voir [20-retours-premier-test.md](20-retours-premier-test.md))
- [x] Nouveau build installé ✅ 29/10 (corrections caméra, réveil, roue de l'heure) : expo.dev → debout → **Builds**
      (ou **Workflows**) ; s'il n'y en a pas : **Build from GitHub** → branche `claude/compassionate-goldberg-gfgu0j`, iOS, `preview`.
- [ ] Réglages → **Vérifier le réveil** : envoyer une capture à Claude, puis **Tester dans 1 minute** (téléphone verrouillé).
- [x] Pompes de face : ça marche ✅ 29/10
- [ ] Préciser le « petit défaut » de la première page (capture).

## Dans l'ordre (01/11) : logo → Supabase → un seul build

- [x] **Logo choisi : C** ✅ 01/11 (version C2 intégrée ; dire « C1 » pour changer, voir `design/marque/logo/planche-c.png`).
- [ ] **Supabase** (15 min) : projet + 2 fichiers SQL + connexion anonyme + 2 variables sur expo.dev.
- [ ] **Un seul build** ensuite, qui contient tout (logo, comptes, marmotte de nuit…).

## Pour le prochain build (joker, story, marmotte de nuit)

- [ ] Réglages → **Vérifier le réveil** : capture à Claude (pour comprendre pourquoi l'alarme n'a pas sonné).
- [x] **Apple Team ID** ✅ 06/11
      ⚠️ Le fichier `AuthKey_….p8` envoyé le 01/11 n'était pas le Team ID mais une clé de push : supprimée ✅.
- [ ] Puis nouveau build depuis le Terminal (nouveau ZIP → `cd …/app` → `npm install` →
      `npx eas-cli build --profile preview --platform ios`) : Apple redemande ton identifiant pour la nouvelle extension.
- [ ] Tester : « Bonne nuit 🌙 » le soir + écran verrouillé, story après le défi, « Toujours debout ? », « Malade ou blessé ? ».

## La marmotte qui avance la nuit (voir [22-marmotte-qui-avance.md](22-marmotte-qui-avance.md))

- [ ] Envoyer à Claude 2-3 **références** d'écran verrouillé (Uber, Flighty, Dribbble) + capture de la version actuelle.
- [ ] Créer le projet **Supabase** (10 min, [15-comptes-et-ligue.md](15-comptes-et-ligue.md)) + coller `0002_sleep_activities.sql`.
- [ ] Créer une **nouvelle clé de push Apple** (l'ancienne a été supprimée) et la mettre dans les secrets Supabase.
- [ ] Déployer la fonction `sleep-tick` + tâche Cron toutes les 10 min (ou laisser Claude le faire).

## Étape 3 : bloquer les apps (Temps d'écran)

- [ ] Demander à Apple l'autorisation « Family Controls » (formulaire sur le site Apple Developer, délai de
      plusieurs jours) : Claude te guidera le moment venu.

## Ensuite : les mises à jour automatiques (Claude build tout seul)

- [ ] Créer un jeton Expo : expo.dev → Account settings → **Access tokens** → Create. Le mettre dans les réglages
      de l'environnement Claude sous le nom `EXPO_TOKEN` (jamais dans le chat).
- [ ] Autoriser les domaines `expo.dev`, `api.expo.dev`, `u.expo.dev`, `storage.googleapis.com`
      (Network access → Allowed domains).

- [x] Envoyer à Claude le **Project ID** ✅ 28/10
- [x] GitHub connecté sur expo.dev ✅ 28/10 (à vérifier : **Base directory** = `app`)
- [ ] Installer le build automatique qui suivra (expo.dev → Builds). Ensuite : plus rien à faire, les mises à jour
      arrivent toutes seules au lancement de l'app.

## Sécurité (urgent)

- [ ] Changer les clés exposées dans la capture : TrustMRR, Perplexity, Cal.com, clé Google/YouTube, secret
      Google OAuth (`GOCSPX-`). Puis `claude mcp remove trustmrr` / `perplexity` et les rajouter.
- [ ] Ranger les nouvelles clés dans l'app **Mots de passe**, les supprimer de Notes.

## Plus tard

- [ ] Supabase (10 min) : voir [15-comptes-et-ligue.md](15-comptes-et-ligue.md).
- [ ] App Store Connect + RevenueCat : voir [17-abonnements-revenuecat.md](17-abonnements-revenuecat.md).
- [ ] Statut pour vendre (micro-entreprise ?) : demander à un comptable.
- [ ] ⚠️ **Depuis le 1er client payant (28/12)** : s'inscrire à l'**App Store Small Business Program** (developer.apple.com → Small Business Program) :
      Apple prend 15 % au lieu de 30 % tant que tu gagnes moins d'1 million $ par an. Puis l'indiquer dans
      RevenueCat (section « Apple Small Business Program ») pour que les chiffres soient justes.
