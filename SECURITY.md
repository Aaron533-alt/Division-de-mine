# Politique de sécurité

## Versions prises en charge

Seule la dernière version de la branche `main` reçoit des correctifs de
sécurité.

| Version                 | Prise en charge |
| ----------------------- | --------------- |
| `main` (dernier commit) | ✅              |
| Versions antérieures    | ❌              |

## Signaler une vulnérabilité

**N'ouvrez pas d'issue publique pour signaler une faille de sécurité.**

Signalez-la de manière privée via l'onglet **Security → Report a vulnerability**
du dépôt GitHub (avis de sécurité privé), ou par courriel à l'adresse du
mainteneur indiquée sur le profil GitHub du propriétaire du dépôt.

Merci d'inclure :

- la description de la vulnérabilité et son impact potentiel ;
- les étapes de reproduction ou une preuve de concept ;
- les versions et configurations concernées ;
- toute suggestion de correctif.

## Engagements

- Accusé de réception sous **72 heures ouvrées**.
- Évaluation et plan de correction communiqués sous **7 jours**.
- Divulgation coordonnée : aucun détail public avant qu'un correctif soit
  disponible.

## Bonnes pratiques pour les contributeurs

- **Ne jamais** versionner de secret (clé d'API, mot de passe, jeton). Le fichier
  `.env` est ignoré par Git ; utilisez `.env.example` pour documenter les
  variables.
- Signalez immédiatement tout secret exposé afin de le révoquer et de purger
  l'historique.
- Les dépendances sont auditées par la CI (`npm audit` recommandé en local).

## Portée

Cette politique couvre le code de ce dépôt. Les services tiers (hébergement,
API externes, fournisseurs d'identité) relèvent de leurs propres politiques.
