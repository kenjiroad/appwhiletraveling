# Vérification légale de Debout (27/12/2026)

Point de départ : un reel d'Edmond Aouad (13/11/2026) qui liste 6 oublis fréquents des applis codées avec l'IA en
France. Les montants viennent du créateur de la vidéo : ce sont des **maximums** prévus par la loi, pas des amendes
automatiques. Ce document n'est pas un avis d'avocat.

| Point de la vidéo | Debout | Verdict |
|---|---|---|
| Inscription sans âge (RGPD) | Pas d'e-mail ni de vrai nom (compte anonyme). La politique dit « 15 ans et plus ». Base légale : le contrat (art. 6.1.b), pas le consentement, donc la règle des 15 ans du RGPD (art. 8) ne s'applique pas directement | ✅ correct (une case « J'ai 15 ans ou plus » serait un plus, pas une obligation ici) |
| Polices Google | Les polices de l'app sont **dans l'app** (aucune connexion à Google). La page légale utilise les polices du système | ✅ |
| Replay de session (enregistrement de l'écran des visiteurs) | Aucun outil de statistiques, de replay ou de pistage | ✅ |
| E-mails sans lien de désinscription | Debout n'envoie aucun e-mail et n'en collecte pas | ✅ (sans objet) |
| Abonnement sans bouton « Résilier » | L'abonnement passe par Apple. Le chemin pour l'arrêter est écrit dans les conditions et dans le rappel de fin d'essai, mais **il n'y a pas de bouton dans l'app** | ✅ pas obligatoire : en Europe, c'est Apple qui vend l'abonnement et fournit la résiliation (Réglages → Abonnements). Bouton laissé de côté par Kenji (28/12) |
| Pas de mentions légales | La page légale donne le nom de l'éditeur et un e-mail, mais **pas de bloc « Mentions légales »** : adresse, téléphone, statut (SIRET si micro-entreprise) et l'hébergeur du site (Netlify) | 🔴 à corriger. Pour une personne seule, la loi (LCEN art. 6) prévoit jusqu'à 1 an et 75 000 € ; les 375 000 € de la vidéo concernent les sociétés |

## À faire

1. ~~Bouton « Gérer ou résilier mon abonnement »~~ : laissé de côté (28/12), pas obligatoire avec Apple. À reprendre
   si des utilisateurs disent ne pas trouver comment annuler.
2. Bloc « Mentions légales » sur `debout-app.netlify.app`. Il faut les infos de Kenji : adresse (celle de la
   micro-entreprise si elle existe), téléphone ou formulaire de contact, statut et SIRET. Hébergeur : Netlify, Inc.,
   512 2nd Street, Suite 200, San Francisco, CA 94107, États-Unis (à revérifier sur netlify.com avant de publier).
