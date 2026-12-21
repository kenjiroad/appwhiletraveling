# Debout — contexte du projet

App iOS grand public de Kenji : **le réveil qui ne s'arrête que quand tu fais tes pompes ou tes
squats**, comptés par l'IA de la caméra (Apple Vision, sur le téléphone). Marché : France, 18–35 ans.
Construite en voyageant, sans Mac : Expo + EAS Build.

- App : `app/` (Expo SDK 58, Expo Router, TypeScript). Module natif de comptage : `app/modules/rep-counter/`.
- Liste de ce que Kenji doit faire : `docs/A-FAIRE-KENJI.md` (à tenir à jour et à lui rappeler).
- Skills design du projet : `.claude/skills/impeccable`, `emil-improve-animations`, `emil-animate` (Reanimated 4 : toujours `mass: 1` dans les ressorts).
- Skill `histoire-du-projet` : tenir à jour l'histoire de l'app (`docs/25-histoire-de-debout.md`) à chaque étape marquante ; à la demande, la régénérer pour le contenu.
- Étapes et décisions : `docs/00-journal.md` (une ligne par étape). Design & marketing : `docs/11-design-marketing-debout.md`.
- Tout écrire en français, simplement. Kenji débute : expliquer les termes techniques.

## Règles de travail

- **Ne rien lancer sans le feu vert de Kenji** quand il s'agit d'une nouvelle direction (il l'a demandé le 22/10/2026).
- Chaque étape terminée est écrite dans `docs/` et ajoutée au journal.
- Ne jamais présenter un chiffre inventé comme une prévision ; sourcer les chiffres de marché.
- Secrets : si Kenji envoie une clé privée ou un jeton dans le chat, ne pas la recopier ; lui faire révoquer et la ranger dans les secrets (Expo, Supabase, environnement Claude).
- TrustMRR : API seulement pour des tendances par catégorie (leurs conditions interdisent de chercher des apps à copier).

## Décisions

- 22/10/2026 — Idée retenue : Debout (après Cordée, Ménage, alternance, Écho…). Voir `docs/08`.
- 22/10/2026 — Stack : Expo + EAS (pas de Mac), Supabase (UE) pour les comptes, RevenueCat pour les abonnements.
- 22/10/2026 — DA « néon » rejetée (« trop Discord ») → DA premium « Aube » + animations (`docs/12`). Gamification gardée.
- 22/10/2026 — Mascotte : marmotte 3D (piste A), 8 niveaux + 6 poses, dans `app/assets/mascot/` (`docs/13`).
- 22/10/2026 — DA « Aube » + mascotte **validées** par Kenji.
- 26/10/2026 — Paywall **obligatoire** (option A, comme Erly) : essai 3 jours puis abonnement (`docs/17`).
- 29/10/2026 — Feu vert : joker de série, story à partager, « Toujours debout ? », sortie de secours, rappel du coucher + Activité en direct « sommeil » (`docs/21`). Blocage des apps = étape 3.
- 01/11/2026 — Écran verrouillé façon Uber, marmotte qui avance la nuit via Supabase + APNs, rappel du soir « réveil de demain » (`docs/22`).
- 04/11/2026 — Lancement payant : 29,99 €/an avec **1 semaine gratuite**, 7,99 €/mois. Vraie ligue Supabase. Réveil testé : il sonne ✅. Nom : « Debout » (marmotte = mascotte).
- 19/11/2026 — **Debout accepté par Apple** et publié (version 1.0, build 5). Envoyé le 18/11.
- 16/12/2026 — **Freemium** (remplace le paywall obligatoire) : réveil, pompes, série, jokers, évolution et story gratuits pour toujours ; **Debout Pro** = ligue complète, squats, marmotte de nuit. Cause : 0 essai lancé par les inconnus en 4 semaines (`docs/26`).
- 21/12/2026 — **Build 6** : retour au **paywall obligatoire** pour les nouveaux, après un nouvel onboarding façon BedOut (essai des pompes avant de payer, 8 sonneries). Les anciens gardent le gratuit. Prix inchangés (`docs/30`).
- 21/12/2026 — Feu vert : **test vidéo d'une semaine** (22–28/12), 14 publications sur 2 comptes, moitié IA, moitié hybride ; jamais de fausse personne ni de faux témoignage (`docs/28`).
- 22/10/2026 — Ordre : valider la DA → compte Apple Developer + premier build EAS → comptes + vraie ligue → AlarmKit + RevenueCat.

## À confirmer (🟡)

- 🟡 Vérifier les conditions d'usage commercial des images Higgsfield (mascotte) avant le lancement.
- ✅ Page légale en ligne sur `https://debout-app.netlify.app` (vérifiée par Kenji le 06/11) : les liens de l'app sont bons.
- 🟡 Statut pour vendre (micro-entreprise ?) : à vérifier avec un comptable.
- 🟡 Code Swift compilé au 1er build EAS (28/10) ✅. Apple Team ID ajouté dans `app.json` (06/11) ✅. Extension « sommeil » (Live Activity) compilée au build Store (06/11) ✅ ; affichage à tester dans TestFlight.
- 🟡 La ligue utilise des joueurs fictifs tant que le projet Supabase n'est pas créé (code prêt : `docs/15`). Sign in with Apple : plus tard.
