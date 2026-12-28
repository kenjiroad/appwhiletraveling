# Bilan à un mois — 16 décembre 2026

Debout est sur l'App Store depuis le 19/11. Vérification faite par Claude sur Supabase (accès en lecture) et GitHub.
RevenueCat : pas d'accès direct (chiffres donnés par Kenji : 48 « customers », 0 abonnement).

## Les chiffres (Supabase, 16/12)

| | |
|---|---|
| Ouvertures de l'app (RevenueCat, « customers ») | 48 (installations, réinstallations et appareils de test d'Apple compris) |
| Comptes créés | 13 (premier le 19/11, dernier le 07/12) |
| Onboarding terminé (profil avec pseudo) | 11 |
| Ont fait au moins un défi | 3 : Stachmou (15 matins, 460 pompes, dernier le 06/12), Kenji (9 matins, 175), Tess (1 matin) |
| Abonnés payants | 0 |
| Actifs ces 7 derniers jours | 0 |
| Nouveaux comptes par semaine | 9 (16/11), 3 (23/11), 0 (30/11), 1 (07/12) |
| Marmotte de nuit (« Bonne nuit ») | 1 nuit enregistrée (19/11) : elle a bien marché au moins une fois |

## Ce que ça veut dire

1. **Le paywall arrête tous les inconnus.** Les 7 personnes hors amis proches ont fini l'onboarding, puis ne sont
   jamais revenues (elles n'ont ouvert l'app que le jour de l'inscription). Aucune n'a lancé l'essai gratuit.
   Hypothèse forte (on ne voit pas directement les vues du paywall) : payer avant d'avoir essayé fait fuir.
2. **Quand on passe le paywall, l'app plaît** : Stachmou a fait 15 matins d'affilée. Le produit tient.
3. **Plus de nouveaux utilisateurs depuis fin novembre** : pas encore de contenu publié, donc pas de distribution.
4. **Plus personne n'a ouvert l'app depuis le 07/12**, même les plus motivés : à comprendre en leur parlant.

## Côté technique

- Supabase actif et sans erreur. Alertes de Supabase : rien de grave. Les fonctions « ligue » et « supprimer mon
  compte » et les comptes anonymes sont voulus. La performance des règles de sécurité (`auth.uid()`) est à optimiser
  plus tard, ça ne compte qu'avec des milliers d'utilisateurs.
- Le ping quotidien (`.github/workflows/supabase-reveil.yml`) échoue tous les jours depuis le 20/11 (24 échecs) : le
  secret GitHub `SUPABASE_PUBLISHABLE_KEY` n'a jamais été ajouté. GitHub envoie un e-mail à chaque échec.
- 2 comptes sans profil (19/11 et 07/12) : l'app a été fermée juste après l'ouverture, sans conséquence.

## Plan proposé pour le premier client payant (à valider par Kenji)

1. **Premier défi offert avant le paywall** (option B du 19/11) + un paywall plus rassurant (« rien à payer
   aujourd'hui », rappel avant la fin de l'essai). Code JavaScript : mise à jour à distance, sans passer par Apple.
2. **Parler aux utilisateurs** : Stachmou (pourquoi il s'est arrêté le 06/12, ce qu'il paierait), et 2 ou 3 des 7
   qui se sont arrêtés au paywall.
3. **Distribution** : une vidéo par jour pendant 2 semaines à partir de `25-histoire-de-debout.md` ; objectif
   100 nouvelles installations pour juger le nouveau paywall.
4. **Mesure** : suivre chaque semaine les essais lancés dans RevenueCat (ou donner à Claude un accès en lecture).

## RevenueCat, lu par l'API le 21/12/2026 (clé en lecture seule)

| Chiffre | Valeur |
|---|---|
| Personnes vues par RevenueCat depuis le 08/11 | **58** (36 sur les 28 derniers jours) |
| Pays | France 32, Canada 7, Suisse 6, États-Unis 6, Outre-mer 5, Belgique 1, Maroc 1 |
| Nouveaux par jour | pic du lancement le 19/11 (11), puis 1 à 4 par jour ; **19/12 : 2, 20/12 : 2, 21/12 : 4** (après la vidéo) |
| Essais gratuits lancés (hors test) | **6**, tous sur l'annuel 29,99 € |
| Essais terminés | 4, **tous annulés avant la fin** (dont celui de Kenji) |
| **Essais en cours** | **2, lancés le 21/12** (France et Martinique), renouvellement automatique actif : 1ers paiements possibles le **28/12** |
| Accès à vie offerts | 4 |
| Abonnés payants, revenus | 0, 0 € |

À noter : ces 2 essais viennent très probablement de **l'ancien paywall obligatoire** que le build 5 montre au 1er
lancement (le freemium ne s'applique qu'au 2e). Ils ont donc peut-être lancé l'essai « pour entrer ». Le build 6 règle ça.

## Point à J+6 du freemium (Supabase lu le 26/12/2026 à 12 h 32, RevenueCat le 23/12)

| Chiffre | 16/12 | 26/12 |
|---|---|---|
| Comptes | 13 | **17** (+4) |
| Profils (pseudo choisi) | 11 | **15** (+4) |
| Profils ouverts sur les 3 derniers jours | 0 (sur 7 jours) | **2** (FJ, Violeettooow, le 25/12) |
| Défis faits depuis le 20/12 | — | **8**, **110 pompes**, par 4 personnes |

- **Les 4 nouveaux** ont tous fait au moins un défi : FJ (inscrit le 21/12, **5 défis, 50 pompes, revenu le 25/12**),
  Violeettooow (22/12, 1 défi de 30, revenue le 25/12), Wawab06 (21/12, 1 défi), Slo (23/12, 1 défi).
- **Aucun ancien n'est revenu** (Jean, Ethan, Youyou, coco, Em's, Ce don, gigagamerofdeath, Stachmou, Lucho, Tess).
  Le freemium n'a donc pas réveillé les anciens ; seuls les nouveaux arrivés après la vidéo jouent.
- RevenueCat (23/12) : **9 nouvelles personnes depuis le 20/12** (2, 5, 2, 0), mais seulement 4 profils créés :
  5 personnes ont ouvert l'app sans aller jusqu'au pseudo. 2 essais en cours (fin le 28/12), 0 payant.
- Ces nouveaux sont encore sur le **build 5** (le build 6 est dans TestFlight, pas encore sur l'App Store).
- Le robot GitHub « Garder Supabase éveillé » **échoue toujours** (encore le 25/12) : le secret
  `SUPABASE_PUBLISHABLE_KEY` n'est pas ajouté.

**Prochaines actions** : ajouter le secret GitHub ; tester le build 6 dans TestFlight puis l'envoyer à Apple
(c'est lui qui change le parcours des nouveaux) ; regarder les 2 essais le 28/12.

## 🎉 Premier client payant (RevenueCat lu le 28/12/2026 à 14 h 07)

| Chiffre | 21/12 | 28/12 |
|---|---|---|
| **Abonnés payants** | 0 | **1** (annuel 29,99 €) |
| Revenus (28 derniers jours) | 0 € | **29,99 €** |
| MRR (revenu mensuel, l'annuel divisé par 12) | 0 € | **2,50 €** |
| Essais en cours | 2 | 2 |
| Personnes vues par RevenueCat | 58 | **66** (13 nouvelles depuis le 21/12) |

- **Essai de Martinique (lancé le 21/12) → payant** le 28/12 à 04 h 32. Renouvellement automatique actif
  (prochain paiement le 28/12/2027). Estimation de RevenueCat pour ce paiement : 32,11 $ payés, dont 5,35 $ de taxes
  et 6,96 $ pour Apple ; **il reste environ 19,80 $ pour Kenji**. Apple garde **30 %** tant que l'inscription au
  Small Business Program n'est pas faite (15 % ensuite).
- **Essai de France (lancé le 21/12)** : annulé avant la fin (« ne se renouvellera pas »), il se termine le 28/12.
- **Nouvel essai en Suisse** le 23/12 : déjà annulé lui aussi, il se termine le 30/12.
- Nouvelles personnes depuis le 21/12 : 21/12 : 5, 22/12 : 2, 23/12 : 1, 24/12 : 2, 25/12 : 1, 26/12 : 0, 27/12 : 2.
- Ce client vient du **build 5** (paywall au 1er lancement) : le build 6 n'est pas encore sur l'App Store.

**Bilan des essais depuis la sortie** : 7 essais lancés (dont celui de Kenji), **1 devenu payant**, 6 annulés.

**Prochaines actions** : s'inscrire au Small Business Program (15 % au lieu de 30 %) ; tester puis envoyer le build 6.
