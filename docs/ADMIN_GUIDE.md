# Guide d’utilisation — administration candy.

Ce guide s’adresse à une personne de la famille qui gère la boutique au quotidien, y compris depuis un téléphone.

## Connexion

1. Ouvrez `/fr/admin` ou `/ar/admin`.
2. Connectez-vous avec le compte propriétaire ou opérateur.
3. Le bandeau indique le mode test lorsque les commandes ne sont pas en production.

Le menu contient six pages : Tableau de bord, Commandes, Livraisons, Produits, Coffrets, Catégories.

Le tableau de bord montre aussi les visiteurs de la boutique : le nombre du jour, le total de la période, et le graphique par jour. Un même navigateur compte une fois par jour.

## Ajouter un produit

1. Produits → + Nouveau produit.
2. Renseignez le nom français et le nom arabe, la catégorie, le prix en dirhams (`95,50` ou `95.50`).
3. Activez **Disponible à la commande** si l’article peut être demandé.
4. Photos : téléversez les images, choisissez la couverture, réordonnez avec Monter / Descendre.
5. Enregistrer le brouillon, puis Aperçu. Sur un article déjà publié, le nom, les photos et le prix en brouillon restent invisibles en boutique jusqu’à Publier.
6. Publier. Le produit apparaît dans sa catégorie, la recherche et son adresse, sans reconstruction du site.

Aucun stock n’est demandé. Un article sans fiche de stock reste commandable lorsqu’il est disponible à la commande.

## Catégories et coffrets

- Créez une catégorie avec un nom français et un nom arabe. Les archives restent masquées par défaut.
- Un coffret a son propre prix, ses photos et sa composition. **Modifier la composition** ouvre le sélecteur. Annuler ne change rien.
- Les produits liés à un coffret affichent seulement une petite photo et leur nom.

## Commandes WhatsApp

1. La cliente compose son panier, puis **Passer la commande**. WhatsApp s’ouvre avec le message. Rien n’est enregistré sur le site.
2. Discutez du prix, de la disponibilité et de la livraison dans WhatsApp.
3. Seulement après accord, ouvrez Commandes → + Nouvelle commande. Saisissez la date, la cliente, le téléphone, la ville, les articles, les prix convenus et les frais de livraison.
4. Enregistrer crée une seule commande. Un double clic ne doit pas créer un doublon.
5. Une commande enregistrée n’est pas un paiement. Enregistrez la livraison et l’encaissement séparément dans Livraisons.

Le site n’a pas de boîte de demandes. Une conversation sans accord ne crée aucune fiche.

## Photos

Les images restent dans `storage/media`, hors du code. Remplacer une photo crée un nouveau fichier pour le brouillon en cours. Les photos déjà publiées ou partagées restent intactes.

## Sauvegarde

Avant toute intervention sur la base, copiez `prisma/dev.db`. La procédure de retour arrière est dans `docs/CATALOG_ROLLBACK.md`. Ne lancez jamais le seed de démonstration sur la base de travail. Les tests automatiques utilisent `prisma/test.db`, pas la base de travail.
