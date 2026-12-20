# Matrice des permissions — candy.

Les comptes réutilisent Auth.js. Chaque action sensible est contrôlée côté serveur.

| Permission | Propriétaire | Opérateur |
|------------|--------------|-----------|
| Lire le tableau de bord | oui | oui |
| Gérer les commandes (confirmation, préparation, expédition) | oui | oui |
| Créer et modifier le catalogue, y compris les photos | oui | oui |
| Publier ou retirer un article | oui | oui |
| Téléverser des images | oui | oui |
| Supprimer définitivement une image | oui | non |
| Ajuster le stock | oui | oui |
| Rapprocher les encaissements COD | oui | non |
| Modifier les réglages sensibles et la confidentialité | oui | non |
| Gérer les comptes | oui | non |

Le dernier accès propriétaire doit rester protégé. Les pages publiques n’affichent pas les données clients.
