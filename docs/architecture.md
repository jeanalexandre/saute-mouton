# Architecture

Application statique d'une page, en TypeScript et DOM natif, sans framework, sans back ni persistance. Les choix d'outils sont dans `docs/stack.md`.

## Modules

| Fichier | Responsabilité |
|---|---|
| `index.html` | Seul document. Contient le DOM de l'écran (chiffre, boutons `+` et reset, aide « Espace ») et le sprite SVG du mouton (`<symbol id="sheep">`). Les éléments utiles aux tests portent `data-testid`. |
| `src/counter.ts` | État du compteur : un entier en variable de module, avec `getCount`, `increment`, `resetCount`. Ne connaît pas le DOM. |
| `src/main.ts` | Branche le DOM : affiche le chiffre, crée et retire les moutons, câble les clics et la barre d'espace. Exporte `mount()`, appelé à l'import. |
| `src/styles/tokens.css` | Seul endroit où les couleurs sont des valeurs ; ailleurs, uniquement `var(--…)`. |
| `src/styles/app.css` | Mise en page et `@keyframes` du saut. |
| `src/*.test.ts` | Tests unitaires (Vitest, happy-dom), à côté du code. |
| `e2e/*.spec.ts` | Tests Playwright contre `vite preview`. |

## Flux d'un incrément

1. Un clic sur `+`, ou une touche Espace n'importe où dans la page, appelle la même fonction `add()` de `mount()`.
2. `add()` appelle `increment()` (état), puis `show()` réécrit le texte du chiffre, pose `--digits` et l'attribut `data-shrunk` à partir de 1000 (le CSS rétrécit alors le chiffre pour qu'il tienne).
3. `spawnSheep()` ajoute un `div.sheep` dans `.stage`. L'animation CSS le fait traverser la scène en sautant par-dessus le chiffre ; un `setTimeout` le retire (1,8 s, ou 0,6 s avec `prefers-reduced-motion`, où il ne bouge pas et s'efface).
4. Plusieurs moutons coexistent : chacun est indépendant, le chiffre n'attend jamais l'animation.

Le reset appelle `resetCount()` puis `show()` ; les moutons en vol finissent leur traversée.

## Livraison

- `npm run build` (Vite) produit `dist/`, avec script et CSS en fichiers externes.
- `Dockerfile` : étape `node:26-alpine` (`npm ci`, `npm run build`), puis `nginxinc/nginx-unprivileged` qui sert `dist/` sur le port 8080 avec `nginx.conf`.
- `nginx.conf` pose sur chaque réponse (`always`) : `Content-Security-Policy: default-src 'self'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`. Un chemin inconnu répond 404.
- `docker-compose.yml` : un service, `expose` seulement, aucune variable d'environnement. Un merge sur `main` déploie via Coolify.

## Décisions qui engagent la suite

- **Aucune ressource externe, ni script ni style en ligne.** La CSP `default-src 'self'` les bloquerait. Donc pas d'attribut `style=` ni de `<style>` : les styles passent par des classes et des fichiers CSS, les valeurs dynamiques par le CSSOM (`el.style.setProperty`, comme `--digits`). Le sprite SVG est un élément inline, ce qui est permis.
- **`e2e/csp.spec.ts` lit la politique dans `nginx.conf`** et l'injecte dans `vite preview` : c'est la seule vérification de la CSP sans Docker. Changer la CSP se fait dans `nginx.conf`, pas dans le test.
- **Couleurs uniquement par tokens.** Un test unitaire échoue sur toute couleur directe hors de `tokens.css`.
- **Retrait des moutons par `setTimeout`**, pas par `animationend` : testable sans navigateur et fiable si l'animation est coupée. La durée est dans `main.ts` et doit rester égale à celle des `@keyframes`.
- **Espace : `preventDefault` sur `keydown` et sur `keyup`**, et `repeat` ignoré. Sans cela, un bouton focalisé déclencherait aussi son propre clic.
- **`mount()` annule ses écouteurs précédents** (`AbortController`) : il peut être rappelé dans les tests sans les empiler sur `document`.
- **État en variables de module, sans persistance** : le compteur repart à 0 au rechargement (non-objectif du brief).
- **Vitest en `css: true`** : sans cela les imports CSS `?inline` sont vides et le test des couleurs passerait à vide.
- **`@playwright/test` épinglé à `1.66.0`**, avec `PLAYWRIGHT_VERSION` de `.factory/Dockerfile` : les deux changent ensemble.
