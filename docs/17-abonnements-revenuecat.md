# Les abonnements (RevenueCat) — code prêt

_Date : 26 octobre 2026_

## C'est quoi RevenueCat ?

Pour vendre un abonnement dans une app iPhone, on passe obligatoirement par Apple (achats intégrés).
**RevenueCat** est un service qui fait l'intermédiaire avec Apple : il gère les achats, les essais gratuits,
les renouvellements, les remboursements, et nous dit simplement « cette personne est abonnée ou non ».
Gratuit jusqu'à 2 500 $ de revenus par mois.

## Ce qui est codé

| Fichier | Rôle |
|---|---|
| `app/src/lib/purchases.ts` | Connexion à RevenueCat, prix réels de l'App Store, achat, restauration, « est abonné ? » |
| `app/src/app/paywall.tsx` | Affiche les vrais prix (dans la monnaie de l'acheteur), message clair si l'achat échoue, « Restaurer mes achats » |
| `app/src/app/_layout.tsx` | Démarre RevenueCat au lancement et le relie au compte Supabase |

- Abonnement « **pro** » débloqué par les deux offres : **annuel** (29,99 €, **1 semaine gratuite** depuis le 04/11) et **mensuel** (7,99 €). 🟡 prix à confirmer.
- Sans la clé RevenueCat (ou sur le web, ou dans Expo Go), les achats restent **factices** : tout le parcours se teste quand même.

## Ce que Kenji doit faire (quand le premier build marche)

**1. App Store Connect** (appstoreconnect.apple.com)
1. **Accords, taxes et banque** : signer l'accord « Applications payantes », ajouter ton compte bancaire et
   remplir les infos fiscales. Sans ça, Apple bloque toute vente.
2. **Apps → +** → Nouvelle app : nom « Debout », langue Français, identifiant `fr.debout.app`.
3. Dans l'app → **Abonnements** : créer un groupe « Debout Pro » avec deux abonnements :
   - `debout_pro_yearly` : 1 an, 29,99 €, avec une **offre de lancement** « gratuite » d'**1 semaine** ;
   - `debout_pro_monthly` : 1 mois, 7,99 €.

**2. RevenueCat** (app.revenuecat.com, compte gratuit)
1. Créer un projet « Debout », ajouter une app **App Store** avec l'identifiant `fr.debout.app`.
2. Suivre leur guide pour relier App Store Connect (une clé « In-App Purchase » à créer chez Apple).
3. **Entitlements** : RevenueCat en a créé un tout seul, `debout_pro` ; y attacher les deux abonnements.
   (Depuis le 06/11, l'app accepte n'importe quel accès actif : le nom exact n'a plus d'importance.)
4. **Offerings** : l'offre `default` avec deux « packages » : **Annual** → `debout_pro_yearly`, **Monthly** → `debout_pro_monthly`.
5. **API keys** : copier la clé publique iOS (commence par `appl_`). Elle est faite pour être dans l'app : pas secrète.

**3. Brancher la clé**
- Dans `app/.env` sur ton Mac : `EXPO_PUBLIC_REVENUECAT_IOS_KEY=appl_…` (voir `.env.example`).
- Pour les builds EAS, le fichier `.env` n'est pas envoyé : mettre la même valeur (et celles de Supabase) sur
  expo.dev → ton projet → **Environment variables**.

**4. Tester sans payer**
Sur l'iPhone : Réglages → App Store → **Compte Sandbox** (un compte de test créé dans App Store Connect →
Utilisateurs et accès → Sandbox). Les achats de test sont gratuits.

## Décision du 21/12/2026 : retour au paywall obligatoire, pour les nouveaux (build 6)

Après un nouvel onboarding (essai des pompes en vrai avant de payer), le paywall ne se ferme plus : semaine gratuite
ou abonnement. Les personnes qui avaient installé Debout avant le build 6 gardent le freemium. Code :
`mustSubscribe()` et `useProLocked()` dans `purchases.ts`. Détails : [30-build-6-onboarding-paywall.md](30-build-6-onboarding-paywall.md).

## Décision : paywall obligatoire (option A, 26/10/2026) — remplacée le 16/12 par le freemium (voir plus bas)

Comme Erly : après l'onboarding, il faut lancer l'essai gratuit (1 semaine depuis le 04/11) (ou payer) pour utiliser l'app.
Pas de bouton « Plus tard ». Si l'abonnement s'arrête, l'app renvoie au paywall et le réveil ne sonne plus.
En mode démo (sans clé RevenueCat), rien n'est bloqué. Code : `useProStatus()` dans `purchases.ts`,
redirection dans `app/src/app/(tabs)/_layout.tsx`.

**Obligatoire avant d'envoyer à Apple** : des liens « Conditions d'utilisation » et « Politique de
confidentialité » sur le paywall et dans la fiche App Store (règle Apple pour les abonnements). À rédiger.

## Pourquoi RevenueCat et pas Stripe ?

- Apple **oblige** à vendre les abonnements d'une app iPhone par ses achats intégrés (règle 3.1.1). Stripe
  ne peut pas remplacer ça dans l'app.
- RevenueCat n'est pas un moyen de paiement : c'est Apple qui encaisse. RevenueCat gère tout autour
  (essai, renouvellements, « est abonné ? », statistiques). Alternatives équivalentes : Adapty, Superwall, ou
  StoreKit directement (plus de code).
- Plus tard, possible : une page de paiement **web** avec Stripe (« web-to-app »), autorisée en Europe sous
  conditions et frais Apple, et aux États-Unis. Pas pour la V1.

## Compte bancaire et statut

- Le compte Apple Developer **individuel** reçoit les paiements sur ton compte bancaire personnel ; Apple
  encaisse et reverse la TVA européenne à ta place.
- Pour vendre régulièrement en France, il faut un statut : la **micro-entreprise** est le plus simple
  (gratuit, en ligne). À vérifier avec un comptable ou l'URSSAF.
- En compte individuel, ton **nom réel** apparaît comme vendeur sur l'App Store. Avec une société (numéro
  D-U-N-S), c'est le nom de la société.

## Donner l'app gratuitement (famille, amis, créateurs)

Après le lancement, deux façons, sans toucher au code :

| | **Accès offert (RevenueCat)** — pour la famille | **Codes d'offre (Apple)** — pour amis, créateurs |
|---|---|---|
| Durée | jusqu'à **à vie** | jusqu'à **1 an**, puis l'abonnement se renouvelle au prix normal s'il n'est pas résilié |
| Où | RevenueCat → **Customers** → la personne → **Grant entitlement** → `debout_pro` → *Lifetime* | App Store Connect → l'abonnement → **Codes d'offre** → gratuit |
| Comment la personne l'utilise | rien à faire | App Store → photo de profil → **Utiliser une carte cadeau ou un code** |
| Limite | perdu si elle supprime l'app (compte anonyme) : il faut le redonner | lié à son compte Apple, suit ses appareils |

Pour l'accès offert (vérifié dans le code le 19/11 : le pseudo est enregistré dès la fin de l'onboarding) :
1. La personne installe Debout, fait l'onboarding avec un pseudo reconnaissable, et s'arrête sur le paywall (sans payer).
2. Supabase → **Table Editor** → `profiles` → la ligne de ce pseudo → copier l'`id`.
3. Ouvrir directement la fiche RevenueCat en collant l'`id` à la fin de cette adresse (la recherche de la page
   Customers ne le trouve pas toujours) : `https://app.revenuecat.com/projects/e9feaabd/customers/<id>`.
   Sur la fiche : cadre **Entitlements** → **+ Grant** → `debout_pro` → **Lifetime**.
   (L'`id` Supabase apparaît dans « App User IDs » comme alias du compte RevenueCat anonyme : c'est normal.)
4. La personne ferme complètement l'app et la rouvre (ou touche « Restaurer mes achats ») : le paywall disparaît.

## Reste à vérifier (🟡)

- Le code Swift n'est pas concerné, mais le SDK RevenueCat n'a été testé que sur le web (achats factices) :
  à vérifier dans le build.

## Décision : freemium (16/12/2026)

Après un mois en ligne : 11 inscrits, 0 essai lancé par les inconnus (`26-bilan-un-mois.md`). Kenji choisit le freemium.
- **Gratuit pour toujours** : le réveil, les pompes comptées par l'IA, la série, les jokers, l'évolution de la
  marmotte, la story à partager, « Toujours debout ? », le rappel du coucher.
- **Debout Pro** (mêmes abonnements, 1 semaine gratuite sur l'annuel) : la ligue complète (le podium reste visible
  en aperçu), les squats, la marmotte de nuit sur l'écran verrouillé.
- Le paywall s'affiche une fois après l'onboarding et se ferme toujours (« Plus tard »). Les fonctions Pro ont un
  cadenas qui y mène : onglet Ligue, choix « Squats · Pro », bouton « Bonne nuit 🌙 · Pro ».
- Code : `useProStatus()` (`purchases.ts`), `ExerciseChoice` (`components/exercise-choice.tsx`). JavaScript
  seulement : envoyé par mise à jour à distance, même empreinte que le build 5.
