# Guide d’utilisation — administration candy.

Ce guide s’adresse à une personne de la famille qui gère la boutique au quotidien, y compris depuis un téléphone.

## Connexion

1. Ouvrez `/fr/admin` ou `/ar/admin`.
2. Connectez-vous avec le compte propriétaire ou opérateur.
3. Le bandeau indique si les commandes sont en mode test, live ou désactivées.

## Ajouter un produit

1. Catalogue → Produits → Ajouter un produit.
2. Renseignez le nom français et le nom arabe, la catégorie, le prix en dirhams (`95,50` ou `95.50`).
3. Onglet Photos : téléversez les images, choisissez la couverture, réordonnez avec Monter / Descendre.
4. Onglet Prix et stock : enregistrez le stock d’ouverture. Modifier la fiche ne remet jamais le stock à zéro.
5. Enregistrer le brouillon, puis Aperçu. Sur un article déjà publié, le nom, les photos et le prix en brouillon restent invisibles en boutique jusqu’à Publier.
6. Publier. Le produit apparaît dans sa catégorie, la recherche et son adresse, sans reconstruction du site.

## Catégories et coffrets

- Créez une catégorie avec un nom français et arabe. Une catégorie fonctionne même sans coffret.
- Un coffret a son propre prix, ses photos et sa composition. Ajoutez les préparations, les quantités et les cadeaux comme le gant.
- Le nombre de coffrets possibles dépend de l’article le plus rare, cadeaux compris.

## Commandes et encaissement

1. Ouvrez Commandes, filtrez par statut, ville ou référence.
2. Confirmez une demande : le stock est réservé à ce moment seulement.
3. Préparez, expédiez, puis marquez livrée.
4. Un retour n’est remis en stock qu’après inspection, avec la case prévue.
5. Le propriétaire rapproche l’encaissement dans Livraison et encaissements. Les totaux sont en dirhams.

## Photos

Les images restent dans `storage/media`, hors du code. On peut réutiliser une photo. On peut la détacher d’un produit. La suppression définitive est refusée tant que la photo est encore utilisée. Dans l’onglet Photos, chaque image a un rôle, un texte alternatif FR/AR, un point focal et un aperçu de carte et de fiche. Une photo refusée peut être relancée sans tout recommencer.

## Sauvegarde

Avant toute intervention sur la base, copiez `prisma/dev.db`. La procédure de retour arrière est dans `docs/CATALOG_ROLLBACK.md`. Ne lancez jamais le seed de démonstration sur la base de travail. Les tests automatiques utilisent `prisma/test.db`, pas la base de travail.
