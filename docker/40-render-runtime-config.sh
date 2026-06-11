#!/bin/sh
# Génère /config.js à partir des variables d'environnement du conteneur.
# Exécuté automatiquement par l'entrypoint de l'image nginx (/docker-entrypoint.d/*).
# Seules les variables listées sont substituées (évite de toucher au reste du JS).
set -e

envsubst '${API_URL} ${GOOGLE_CLIENT_ID} ${GOOGLE_MAPS_API_KEY} ${USE_HASH_ROUTE}' \
  < /usr/share/nginx/templates/config.template.js \
  > /usr/share/nginx/html/config.js
