# Stack : saute-mouton

Type : application web statique (une page, sans back ni données)

## Choix
| Domaine | Choix | Pourquoi |
|---|---|---|
| Langage | TypeScript 6 | Types sur l'état du compteur et le cycle de vie des moutons. Pas la 7 : `typescript-eslint` 8 exige `<6.1.0`. |
| Framework | Aucun : DOM natif | Un écran, deux boutons, une animation. Un framework pèserait plus que l'application. |
| Build | Vite 8 | Serveur de dev, build statique dans `dist/`, `vite preview` pour les e2e. |
| Styles | CSS natif, custom properties | Les 9 tokens de `docs/ux.md` deviennent des variables CSS ; le saut est un `@keyframes`. Pas de Tailwind. |
| État | Variables de module | Un entier et la liste des moutons en vol. Aucune persistance (non-objectif). |
| Routage | Aucun | Un seul écran. |
| Back, données, API | Aucun | Non-objectifs du brief. |
| Tests unitaires | Vitest 5, environnement `happy-dom` | Logique du compteur et effets sur le DOM, sans navigateur. |
| E2E | Playwright 1, Chromium seul, contre `vite preview` | Vérifie le parcours réel : clics, espace, moutons qui vont au bout. Rien à composer, donc pas de `docker compose` pour les tests. |
| Typage | `tsc --noEmit` | Vite ne vérifie pas les types. |
| Qualité | ESLint 10 avec `typescript-eslint` 8, Prettier 3 | Habitude de l'auteur. |
| Audit | `npm audit` | Aucun outil en plus. |
| Runtime | Node 26 (LTS), npm | Vitest 5 exige Node ≥ 22.12. Sert au dev et au build, pas à l'exécution. |
| Hébergement | Coolify, conteneur nginx | Habitude de l'auteur. |
| Code | GitHub, branche `main`, Conventional Commits | Habitude de l'auteur. Le dépôt local est encore sur `master`, sans remote : à régler avant la première issue. |

## Bibliothèques
Aucune dépendance d'exécution. Toutes sont des dépendances de développement.

| Bibliothèque | Rôle |
|---|---|
| `vite` | Serveur de dev, build, preview |
| `typescript` | Compilateur, vérification des types |
| `vitest` | Tests unitaires |
| `happy-dom` | DOM simulé pour Vitest |
| `@playwright/test` | Tests de bout en bout |
| `eslint` | Lint |
| `typescript-eslint` | Règles et parseur TypeScript pour ESLint |
| `prettier` | Formatage |

## Structure du dépôt
Paquet unique à la racine, pas de workspaces.

```
index.html            page unique
src/
  main.ts             branchement du DOM et des événements
  counter.ts          état du compteur, sans DOM
  sheep.ts            création, animation et retrait d'un mouton
  styles/tokens.css   tokens de docs/ux.md
  styles/app.css      mise en page et animations
  *.test.ts           tests unitaires, à côté du code
e2e/*.spec.ts         tests Playwright
public/               fichiers statiques
Dockerfile            image de livraison
docker-compose.yml    service unique pour Coolify
nginx.conf            service de dist/ et en-têtes
.factory/Dockerfile   image des agents
```

`dist/`, `node_modules/`, `playwright-report/` et `test-results/` sont générés : hors git, hors lint et formatage.

## Livraison
- Un conteneur : Dockerfile multi-stage, étape Node qui lance `npm ci` et `npm run build`, étape nginx non root qui sert `dist/`.
- Coolify, build pack Docker Compose, un seul service, aucun port publié (`expose` seulement).
- Un merge sur `main` déploie.
- En-têtes de sécurité posés par nginx : `Content-Security-Policy` sans source externe, `X-Content-Type-Options`, `Referrer-Policy`.
- Aucun secret, aucune variable d'environnement.
- Images épinglées : `node:26-alpine` (build) et `nginxinc/nginx-unprivileged:1.30.6-alpine3.24` (nginx stable, non root, écoute sur 8080). Tag nginx vérifié sur Docker Hub ; jamais `latest`.

## Ajouter une dépendance
- Le dev ajoute seul une bibliothèque de développement de petite surface qui sert l'issue, et le dit dans ses décisions.
- Passent par l'humain : toute dépendance d'exécution, un framework, un service externe, un changement de version majeure.
- La version de `@playwright/test` et celle de `.factory/Dockerfile` (`PLAYWRIGHT_VERSION`) changent ensemble.
