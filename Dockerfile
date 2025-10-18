# Étape 1 : build de l'app
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run openapi:local
RUN npm run build

# Étape 2 : servir avec un serveur léger (nginx)
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
# Optionnel : fichier de config pour React Router
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
