// Configuration runtime de l'application.
//
// En production, ce fichier est RÉÉCRIT au démarrage du conteneur nginx à partir
// des variables d'environnement du service Cloud Run
// (cf. docker/config.template.js + docker/40-render-runtime-config.sh).
//
// En local (`npm run dev`) il reste vide : l'app retombe sur .env.development
// (cf. src/config/runtime.ts).
globalThis.__APP_CONFIG__ = {}
