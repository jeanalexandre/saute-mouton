# saute-mouton

Un compteur de moutons dans une page web : un bouton `+` ajoute un mouton, un bouton « Remettre à zéro » remet le compteur à 0, et un mouton saute par-dessus le chiffre à chaque incrément.
Page unique, sans serveur ni données : le compteur repart à 0 au rechargement.

## Prérequis

- Node 26 (LTS) et npm, pour le développement et le build.
- Docker, seulement pour lancer le conteneur de livraison.

## Installer et lancer en local

```sh
git clone https://github.com/jeanalexandre/saute-mouton.git
cd saute-mouton
npm ci
npm run dev
```

Vite affiche l'adresse du serveur de développement (par défaut <http://localhost:5173>).

Pour servir le build de production : `npm run build`, puis `npm run preview`.

## Lancer dans le conteneur de livraison

L'image construit l'application avec Node puis la sert avec nginx, en non root, sur le port 8080.

```sh
docker build -t saute-mouton .
docker run --rm -p 8080:8080 saute-mouton
```

L'application est alors sur <http://localhost:8080>.

`docker-compose.yml` décrit le même service pour Coolify : il n'expose le port 8080 qu'aux autres conteneurs et ne le publie pas sur l'hôte.

## Qualité

Tests, lint, formatage, types, build et audit : voir « Commandes de qualité » dans [`CLAUDE.md`](CLAUDE.md).

## Aller plus loin

- [`docs/architecture.md`](docs/architecture.md) : comment le code est construit.
- [`docs/stack.md`](docs/stack.md) : choix techniques et livraison.
