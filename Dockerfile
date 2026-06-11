# Étape 1 : build de l'app
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .

# Build-once : aucune valeur d'environnement gravée ici. Le client API (src/api)
# et .openapi.json sont versionnés → build identique à la CI et reproductible
# (pas de génération réseau). La config par env est injectée au runtime (étape 2).
RUN npm run build

# Étape 2 : servir avec nginx + injection de la config par environnement au runtime.
FROM nginx:alpine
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
