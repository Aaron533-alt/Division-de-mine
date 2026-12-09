# Contribuer à Division des Mines et de la Géologie

Merci de votre intérêt pour ce projet. Ce document décrit le processus de
contribution.

## Avant de commencer

- Consultez les [issues](../../issues) ouverts pour éviter les doublons.
- Pour un changement important, ouvrez d'abord une issue de discussion.
- Les contributions doivent respecter le [code de conduite](#code-de-conduite).

## Environnement de développement

```bash
npm ci
cp .env.example .env
npm run dev
```

Prérequis : Node.js ≥ 22.22 (voir `.nvmrc`).

## Convention de branches

| Préfixe      | Usage                                           |
| ------------ | ----------------------------------------------- |
| `feat/…`     | Nouvelle fonctionnalité                         |
| `fix/…`      | Correction de bug                               |
| `docs/…`     | Documentation uniquement                        |
| `refactor/…` | Refactorisation sans changement de comportement |
| `test/…`     | Ajout ou correction de tests                    |
| `chore/…`    | Maintenance, dépendances, outillage             |

## Convention de commits

Nous suivons [Conventional Commits](https://www.conventionalcommits.org/fr/) :

```text
feat(permis): ajouter le filtre par date d'expiration
fix(production): corriger le calcul du tonnage cumulé
docs(readme): détailler la procédure de déploiement
```

## Avant d'ouvrir une pull request

Toutes ces commandes doivent réussir :

```bash
npm run lint
npm run format:check
npm run typecheck
npm test
npm run build
```

## Règles de qualité

- **Tests** : toute nouvelle fonctionnalité ou correction de bug doit être
  accompagnée de tests. La CI refuse une PR sans tests sur du code métier.
- **Types** : pas de `any` non justifié. Privilégiez des types explicites aux
  frontières du domaine (permis, opérateur, production).
- **Formatage** : appliqué automatiquement par Prettier ; ne discutez pas du
  style en revue, laissez l'outil décider.
- **Commits** : atomiques et lisibles ; un commit = un changement cohérent.
- **Revue** : au moins une approbation est requise avant fusion.

## Signaler un bug

Ouvrez une issue en utilisant le modèle prévu et incluez :

1. Les étapes pour reproduire.
2. Le comportement attendu et le comportement observé.
3. La version (commit ou tag), le navigateur et le système d'exploitation.
4. Toute capture d'écran ou message d'erreur utile.

## Code de conduite

Soyez respectueux, constructif et inclusif. Les comportements harcelants ou
discriminatoires ne sont pas tolérés et entraîneront l'exclusion du projet.
