# Image des agents pour saute-mouton.
# Rien du projet n'est copié ici : l'agent clone le dépôt au démarrage.

FROM node:26-bookworm-slim AS node

FROM jaja-factory/base:dev

# Doit rester égale à la version de @playwright/test du package.json.
ARG PLAYWRIGHT_VERSION=1.66.0

USER root

# Node 26 et npm, repris de l'image officielle (même Debian 12 que la base).
COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY --from=node /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s ../lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
 && ln -s ../lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx \
 && apt-get update \
 && apt-get install -y --no-install-recommends libatomic1

# Paquets système dont Chromium a besoin pour les e2e.
RUN npx --yes playwright@${PLAYWRIGHT_VERSION} install-deps chromium \
 && rm -rf /var/lib/apt/lists/* /root/.npm

USER agent

# Chromium de Playwright, dans le cache de l'utilisateur agent.
RUN npx --yes playwright@${PLAYWRIGHT_VERSION} install chromium \
 && rm -rf /home/agent/.npm/_npx
