# Build 6 : nouvel onboarding, paywall obligatoire et sonneries (21/12/2026)

Décidé par Kenji le 21/12 : on reprend la logique de l'onboarding de BedOut (analysé dans
[29-onboarding-bedout.md](29-onboarding-bedout.md)), puis un **paywall obligatoire** avec la semaine gratuite. On
revient donc sur le freemium du 16/12 **pour les nouveaux**. Les prix ne bougent pas.

Règle gardée : on reprend les **idées** de BedOut (l'ordre, la psychologie), jamais leurs textes, leur design, leur
mascotte ni leurs sons.

## 1. Les 3 choix de Kenji (21/12)

| Question | Réponse |
|---|---|
| Les gens qui utilisent déjà Debout gratuitement ? | **Ils gardent le gratuit** (réveil + pompes) pour toujours. Seuls les nouveaux voient le paywall obligatoire |
| Le paywall peut-il se fermer ? | **Non** pour les nouveaux : il faut lancer la semaine gratuite (ou payer). Sans abonnement, le réveil ne sonne pas |
| Les 8 sonneries dans le build 6 ? | **Oui** |

## 2. Les prix (RevenueCat vérifié le 21/12)

Rien ne change, tout est déjà en place dans RevenueCat et l'App Store :

| Offre | Prix | Essai | Produit |
|---|---|---|---|
| Annuel (présélectionné) | **29,99 €/an**, affiché « soit 0,58 €/semaine » | **7 jours gratuits** | `debout_pro_yearly` |
| Mensuel | **7,99 €/mois** | aucun | `debout_pro_monthly` |

Face à BedOut (39,99 €/an avec 3 jours d'essai, ou 4,99 €/semaine, relevé le 21/12 sur l'iPhone de Kenji) : Debout
est **10 € moins cher à l'année** et l'essai est **2 fois plus long**.

État RevenueCat le 21/12 (API) : 2 essais en cours, 0 abonnement payant, 36 nouveaux clients sur 28 jours.

## 3. Le nouvel onboarding (18 écrans, environ 3 minutes)

Tout le texte arrive **mot par mot** (les mots montent et apparaissent l'un après l'autre), comme si l'app parlait.

| # | Écran | Ce qui se passe |
|---|---|---|
| 1 | Accroche | Écran noir : « Le problème, ce n'est pas ton réveil. » puis, en or, « C'est le bouton Arrêter. » On touche l'écran |
| 2 | Accroche | « Encore 9 minutes… », « Encore 9… », « Et ta matinée est déjà partie. » (9 min = le vrai snooze d'iPhone) |
| 3 | Pseudo | La marmotte dort, « Comment on t'appelle ? » |
| 4 | Bonjour | La marmotte se réveille d'un bond : « Salut Kenji ! » |
| 5–7 | Questions | Combien de snoozes, combien de temps au lit, ce que tu veux changer (3 choix max). Une réponse = on passe à la suite |
| 8 | **Miroir calculé** | « Chaque matin, tu perds environ 45 minutes » → « 274 heures par an, soit 11 jours entiers ». Vrai calcul à partir de ses réponses (snoozes × 9 min + temps au lit, × 365) |
| 9 | Comment ça marche | 3 cartes qui arrivent l'une après l'autre |
| 10 | Heure du réveil | La roue d'iOS |
| 11 | Mission | Pompes ou squats, et combien |
| 12 | Avant l'essai | Où poser le téléphone, puis **l'accès caméra demandé à ce moment-là** (« rien n'est envoyé ») |
| 13 | **Essai en vrai** | **5 pompes comptées par la caméra**, avant de payer. Bouton « Passer » toujours visible |
| 14 | Victoire | La marmotte fête, « Mission réussie », puis **la demande de note ⭐** (Apple décide s'il l'affiche) |
| 15 | Autorisations | Pourquoi le réveil iOS et les notifications, puis les demandes d'iOS. « Pas de pub, pas de pistage. Jamais. » |
| 16 | **Sonnerie** | 8 sons rangés par ambiance, on touche pour écouter (même en silencieux) |
| 17 | **Engagement** | Récap (heure, mission, sonnerie) + « Je m'engage » **à maintenir appuyé** : le bouton se remplit de soleil, l'iPhone vibre, la marmotte se lève |
| 18 | Ton plan | Demain matin en 3 temps, et **le vrai niveau de la marmotte dans 21 matins** (règles d'XP de l'app : 15 pompes → Coq, niveau 4) |

Ce qu'on n'a **pas** pris à BedOut : les chiffres inventés (« des milliers d'utilisateurs »), la date inventée
(« tu deviendras du matin le 6 mars »), la fausse barre de chargement, la demande de pistage publicitaire, les
chansons connues.

Pas encore fait : le choix des **jours** du réveil (lundi → dimanche). Debout sonne tous les jours ; c'est écrit
« tous les jours » dans le récap. À ajouter plus tard si Kenji le veut.

## 4. Le paywall

**Nouveaux utilisateurs** (impossible à fermer) :
- La marmotte, « Essaie Debout gratuitement. », puis en or **« Rien à payer aujourd'hui. »**
- **La frise de l'essai**, avec les vraies dates :
  - 🔓 Aujourd'hui : tout est débloqué (réveil, pompes et squats, ligue, marmotte de nuit) ;
  - 🔔 Jour 5 : on te prévient par notification ;
  - ⭐ Jour 7 : l'abonnement commence. « Annule avant, et tu ne paies rien. »
- Annuel présélectionné (−69 %), Mensuel, bouton « Essayer 1 semaine gratuite ».
- Sous le bouton : « 7 jours gratuits, puis 29,99 €/an. Annulable à tout moment. » + les lignes obligatoires d'Apple
  (renouvellement, Conditions, Confidentialité) + « Restaurer ».

**Le rappel promis est réel** : RevenueCat nous donne la date de fin de l'essai ; l'app programme une notification
« Ta semaine gratuite se termine bientôt » **2 jours avant, à 19 h**, avec le chemin pour annuler. Si la personne a déjà
annulé, pas de rappel.

**Anciens utilisateurs** : l'ancien paywall freemium (ligue, squats, marmotte de nuit), avec « Plus tard ».

## 5. Qui est « ancien » ?

Au **1er lancement du build 6**, l'app regarde si des réglages sont déjà enregistrés sur le téléphone :
- oui → c'est quelqu'un qui avait déjà fait l'onboarding avant → **gratuit gardé** pour toujours ;
- non → nouvel utilisateur → nouvel onboarding → paywall obligatoire.

C'est enregistré une fois pour toutes sur le téléphone. Si quelqu'un supprime son compte dans l'app puis recommence,
il est traité comme un nouveau.

Attention : toutes les données de Debout sont dans le **trousseau de l'iPhone** (expo-secure-store), qu'iOS **garde
quand on supprime l'app**. Supprimer puis réinstaller ne fait donc pas de toi un « nouveau ».

**Aperçu pour tester (28/12)** : dans Réglages, un appui long (1,5 s) sur le titre « Réglages » ouvre
`/onboarding?apercu=1` : les mêmes écrans, mais rien n'est enregistré (ni réglages, ni accès, ni synchro), on peut
sortir en glissant depuis le bord gauche, et la fin montre le paywall des nouveaux avec « Fermer l'aperçu ».
Envoyé au build 6 par mise à jour à distance le 28/12 (même version native, empreinte 46c61e6e…).

Sans abonnement (essai annulé et terminé, paiement arrêté), un nouvel utilisateur retombe sur le paywall et **les
réveils sont annulés**, comme avant le 16/12.

## 6. Les 8 sonneries

Composées par code (`app/scripts/make-sounds.py`) : 100 % à nous, rien d'emprunté, gratuit.

| Ambiance | Sons |
|---|---|
| Doux (montent doucement en volume) | Aube (par défaut), Marimba, Carillon |
| Classiques | Bip, Réveil rétro |
| Énergiques | Fanfare, Tambours |
| Brutal | Sirène |

- Fichiers : `app/assets/sounds/*.wav`, 15 secondes chacun (iOS accepte jusqu'à 30 s).
- Le **vrai réveil d'iOS (AlarmKit)** et les notifications de secours sonnent avec le son choisi.
- Choix dans l'onboarding **et** dans les Réglages (avec écoute).
- 🟡 À écouter sur l'iPhone dans TestFlight : je ne peux pas entendre les sons d'ici. Si un son déplaît, je le refais.

## 7. Le reste du build 6

- **Mises à jour à distance dès le 1er lancement** : l'app attend la mise à jour 3 secondes au maximum avant de
  s'ouvrir. Comme ça, une correction de l'onboarding atteint aussi les nouveaux.
- **Version 1.1.0** (Apple exige un nouveau numéro de version après la 1.0).
- Nouveaux modules iPhone : `expo-audio` (écouter les sons ; ni micro ni lecture en arrière-plan demandés) et
  `expo-store-review` (la demande de note).

## 8. Fichiers

| Fichier | Rôle |
|---|---|
| `app/src/app/onboarding.tsx` | Les 18 écrans |
| `app/src/app/paywall.tsx` | Le paywall (nouveaux / anciens) |
| `app/src/components/reveal-text.tsx` | Le texte qui arrive mot par mot |
| `app/src/components/hold-button.tsx` | « Je m'engage » à maintenir appuyé |
| `app/src/components/sound-picker.tsx` | Le choix de sonnerie avec écoute |
| `app/src/lib/sounds.ts` + `app/assets/sounds/` | Les 8 sons |
| `app/src/lib/purchases.ts` | `mustSubscribe()`, `useProLocked()`, date de fin d'essai |
| `app/src/lib/storage.ts` | « Ancien » ou « nouveau », date de fin d'essai, sonnerie |
| `app/src/lib/alarm.ts` | Son du réveil, rappel 2 jours avant la fin de l'essai |
| `app/modules/debout-alarm/ios/DeboutAlarmModule.swift` | AlarmKit sonne avec le son choisi |
| `app/src/app/(tabs)/_layout.tsx` | Renvoie les nouveaux sans abonnement vers le paywall |

## 9. Vérifié / pas vérifié

- ✅ Types TypeScript et lint sans erreur.
- ✅ Les 18 écrans parcourus dans l'aperçu web (captures faites), paywall vérifié sur un grand et un petit iPhone.
- 🟡 Pas encore vérifié sur un vrai iPhone : le comptage pendant l'essai, le son d'AlarmKit, la demande de note, le
  paywall avec les vrais prix. → **TestFlight du build 6**.
- 🟡 Le code Swift (son d'AlarmKit) n'est compilé qu'au build EAS.
