# Division Provinciale des Mines et Géologie du Lualaba

Portail officiel interactif de la **Division Provinciale des Mines et Géologie
du Lualaba** (Kolwezi, République Démocratique du Congo).

Consultation des données minières, des rapports géologiques officiels et des
actualités du secteur minier dans les six territoires du Lualaba.

---

## Sommaire

- [Fonctionnalités](#fonctionnalités)
- [Démarrage rapide](#démarrage-rapide)
- [Scripts disponibles](#scripts-disponibles)
- [Configuration](#configuration)
- [Architecture](#architecture)
- [Qualité et CI](#qualité-et-ci)
- [Contribution](#contribution)
- [Sécurité](#sécurité)
- [Licence](#licence)

---

## Fonctionnalités

| Module                | Description                                                                    |
| --------------------- | ------------------------------------------------------------------------------ |
| Sites miniers         | Référentiel des sites de production et de leurs exploitants                    |
| Rapports géologiques  | Consultation, filtrage et export des rapports officiels                        |
| Actualités & agenda   | Publications institutionnelles et calendrier sectoriel                         |
| Kiosque               | Vue synthétique pour les guichets d'accueil                                    |
| Administration        | Tableau de bord de gestion du contenu du portail                               |
| Données territoriales | Profils des territoires (Kolwezi, Mutshatsha, Lubudi, Dilolo, Kapanga, Sandoa) |

## Démarrage rapide

### Prérequis

- **Node.js ≥ 22.22** (voir `.nvmrc` ; `nvm use` pour l'activer)
- **npm ≥ 10**

### Installation

```bash
git clone https://github.com/Aaron533-alt/Division-de-mine.git
cd Division-de-mine

npm ci                      # dépendances verrouillées
cp .env.example .env        # configuration locale
npm run dev                 # http://localhost:5173
```

### Build de production

```bash
npm run build     # vérification TypeScript + bundle optimisé
npm run preview   # prévisualisation du build
```

## Scripts disponibles

| Commande               | Description                                        |
| ---------------------- | -------------------------------------------------- |
| `npm run dev`          | Serveur de développement avec rechargement à chaud |
| `npm run build`        | Vérification des types puis build de production    |
| `npm run preview`      | Prévisualisation locale du build                   |
| `npm run typecheck`    | Vérification des types TypeScript uniquement       |
| `npm run lint`         | Analyse statique (oxlint)                          |
| `npm test`             | Exécution de la suite de tests (Vitest)            |
| `npm run test:watch`   | Tests en mode surveillance                         |
| `npm run format`       | Formatage automatique (Prettier)                   |
| `npm run format:check` | Vérifie le formatage sans modifier                 |
| `npm run clean`        | Supprime `dist/`                                   |

## Configuration

Les variables d'environnement sont décrites dans [`.env.example`](.env.example).
Copiez ce fichier en `.env` et adaptez les valeurs.

| Variable         | Description                                                         |
| ---------------- | ------------------------------------------------------------------- |
| `GEMINI_API_KEY` | Clé d'API pour les appels Gemini (fonctionnalités assistées par IA) |
| `APP_URL`        | URL publique de l'application (liens autoréférents, callbacks)      |

> ⚠️ Le fichier `.env` est ignoré par Git. **Ne versionnez jamais de secret.**

## Architecture

```text
.
├── .github/                  # Workflows CI et modèles d'issues/PR
├── public/assets/            # Ressources statiques (images institutionnelles)
├── src/
│   ├── assets/images/        # Images d'actualités référencées par les données
│   ├── components/           # Composants du portail
│   │   ├── AdminDashboard.tsx
│   │   ├── BiometricAuthPanel.tsx
│   │   ├── HeaderHeroDock.tsx
│   │   ├── MiningDataSection.tsx
│   │   ├── NewsAndAgendaSection.tsx
│   │   └── PortalModals.tsx
│   ├── context/              # État partagé du contenu du site
│   ├── data/                 # Référentiel de données du Lualaba
│   ├── test/                 # Configuration globale des tests
│   ├── utils/                # Authentification biométrique et utilitaires
│   ├── App.tsx               # Composant racine
│   └── main.tsx              # Point d'entrée React
├── metadata.json             # Métadonnées de l'application
├── vite.config.ts            # Configuration Vite + Vitest
└── tsconfig.json             # Configuration TypeScript
```

**Stack :** TypeScript · React 19 · Vite 8 · Tailwind CSS 4 · Motion ·
lucide-react · Vitest · oxlint · Prettier

## Qualité et CI

Chaque push sur `main` et chaque pull request déclenche
[`.github/workflows/ci.yml`](.github/workflows/ci.yml) :

1. `npm run typecheck` — vérification des types
2. `npm run lint` — analyse statique
3. `npm test` — suite de tests
4. `npm run build` — build de production

### Couverture de tests

Les tests couvrent actuellement les fonctions sensibles d'authentification
biométrique (`src/utils/biometricAuth.test.ts`) : similarité cosinus des
descripteurs faciaux, moyenne et normalisation L2, cas limites (vecteurs
vides, longueurs incohérentes, division par zéro).

> Le formatage Prettier n'est pas encore imposé en CI : le code existant n'est
> pas uniformément formaté. `npm run format` reste disponible pour un
> alignement progressif.

## Contribution

Merci de lire [`CONTRIBUTING.md`](CONTRIBUTING.md). En résumé :

1. Créez une branche depuis `main` (`feat/…`, `fix/…`, `docs/…`).
2. Ajoutez ou mettez à jour les tests concernés.
3. Vérifiez `npm run typecheck && npm run lint && npm test`.
4. Ouvrez une pull request en décrivant le problème et la solution.

## Sécurité

**N'ouvrez pas d'issue publique pour une vulnérabilité.** Suivez la procédure
de [`SECURITY.md`](SECURITY.md).

## Licence

Le code source est publié sous licence [MIT](LICENSE).
