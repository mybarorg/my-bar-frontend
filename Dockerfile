# Étape 1 : build de l'app
# Image épinglée par digest (build reproductible) — mettre à jour le sha lors d'un bump.
FROM node:22-alpine@sha256:9385cd9f3001dfc3431e8ead12c43e9e1f87cc1b9b5c6cfd0f73865d405b27c4 AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .

# Build-once : aucune valeur d'environnement gravée ici. Le client API (src/api)
# et .openapi.json sont versionnés → build identique à la CI et reproductible
# (pas de génération réseau). La config par env est injectée au runtime (étape 2).
RUN npm run build

# Étape 2 : servir avec nginx + injection de la config par environnement au runtime.
# Image épinglée par digest (build reproductible) — mettre à jour le sha lors d'un bump.
FROM nginx:alpine@sha256:8b1e78743a03dbb2c95171cc58639fef29abc8816598e27fb910ed2e621e589a
# Patch des paquets OS Alpine (openssl/libxml2…) : applique les correctifs CVE
# disponibles au-delà de ceux figés dans le tag de base, pour passer le scan Trivy.
RUN apk upgrade --no-cache
COPY --from=build /app/dist /usr/share/nginx/html
# Config nginx (SPA + cache headers)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Config runtime : le template est substitué par 40-render-runtime-config.sh
# (exécuté par l'entrypoint nginx) à partir des env vars du service Cloud Run.
COPY docker/config.template.js /usr/share/nginx/templates/config.template.js
COPY docker/40-render-runtime-config.sh /docker-entrypoint.d/40-render-runtime-config.sh
RUN chmod +x /docker-entrypoint.d/40-render-runtime-config.sh

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
