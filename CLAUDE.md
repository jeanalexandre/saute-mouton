# saute-mouton

Compteur de moutons dans une page web : un bouton `+`, un bouton reset, un mouton qui saute par-dessus le compteur à chaque incrément.

## Cadrage
- `README.md` : installer, lancer, livrer.
- `docs/architecture.md` : modules, flux, livraison, décisions qui engagent la suite.
- `docs/brief.md` : problème, besoins, non-objectifs.
- `docs/ux.md` : parcours, écran, accessibilité, tokens.
- `docs/maquettes/` : maquettes HTML de référence.
- `docs/stack.md` : choix techniques, structure, livraison, règle d'ajout de dépendance.

## État du dépôt
Le socle est livré : `package.json` et les scripts ci-dessous existent sous ces noms exacts.

## Commandes de qualité
| But | Commande |
|---|---|
| Installation | `npm ci` |
| Tests unitaires | `npm test` |
| Tests ciblés | `npm test -- src/counter.test.ts` |
| E2E | `npm run e2e` |
| Lint | `npm run lint` |
| Formatage (vérifier) | `npm run format:check` |
| Formatage (corriger) | `npm run format` |
| Types | `npm run typecheck` |
| Build | `npm run build` |
| Audit | `npm audit --audit-level=high` |

- `npm test` et `npm run e2e` n'affichent que les échecs et un résumé.
- `npm run e2e` construit l'application et lance `vite preview` lui-même : aucune préparation manuelle.

## Conventions
- Documentation en français, code et identifiants en anglais.
- Commits en Conventional Commits, en anglais. Branche principale : `main`.
- TypeScript strict, sans framework : DOM natif, CSS natif.
- Les couleurs passent par les tokens de `src/styles/tokens.css`, jamais en valeur directe.
- Tests unitaires à côté du code (`src/*.test.ts`), e2e dans `e2e/*.spec.ts`.
- `dist/`, `playwright-report/` et `test-results/` sont générés : jamais édités, jamais commités.
- Aucune dépendance d'exécution sans accord de l'humain (voir `docs/stack.md`).
