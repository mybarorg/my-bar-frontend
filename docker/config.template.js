// Template substitué par `envsubst` au démarrage du conteneur (build-once).
// Les ${...} sont remplacés par les variables d'environnement du service Cloud Run.
// Voir docker/40-render-runtime-config.sh.
globalThis.__APP_CONFIG__ = {
  apiUrl: "${API_URL}",
  googleClientId: "${GOOGLE_CLIENT_ID}",
  googleMapsApiKey: "${GOOGLE_MAPS_API_KEY}",
  useHashRoute: "${USE_HASH_ROUTE}",
}
