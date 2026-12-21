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
