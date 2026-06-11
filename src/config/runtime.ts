/**
 * Configuration runtime de l'application (modèle build-once / deploy-many).
 *
 * L'image Docker est construite UNE seule fois, sans valeur propre à un
 * environnement. Au démarrage du conteneur, un script de `/docker-entrypoint.d`
 * génère `/config.js` (via `envsubst` sur `docker/config.template.js`) qui
 * définit `window.__APP_CONFIG__` AVANT le chargement du bundle (cf. index.html).
 *
 * En local (`npm run dev`), en test et dans l'APK Capacitor, ce global est vide :
 * on retombe alors sur les variables Vite (`.env.*`, figées au build) puis sur
 * des valeurs par défaut.
 *
 * ⚠️ Toutes ces valeurs sont PUBLIQUES (servies au navigateur). Aucune n'est un
 *    secret : la clé Maps et le Client ID OAuth doivent être restreints côté GCP
 *    (référent HTTP / origine).
 */

export interface AppRuntimeConfig {
  apiUrl: string
  googleClientId: string
  googleMapsApiKey: string
  useHashRoute: boolean
}

declare global {
  interface Window {
    __APP_CONFIG__?: Partial<Record<keyof AppRuntimeConfig, string>>
  }
}

const injected = (typeof window !== "undefined" && window.__APP_CONFIG__) || {}

/**
 * Première valeur non vide : config runtime injectée > variable Vite > défaut.
 * Un placeholder `envsubst` non résolu donne une chaîne vide, donc ignoré.
 */
function resolve(
  injectedValue: string | undefined,
  buildValue: string | undefined,
  fallback: string
): string {
  const candidate = (injectedValue ?? "").trim() || (buildValue ?? "").trim()
  return candidate || fallback
}

export const runtimeConfig: AppRuntimeConfig = {
  apiUrl: resolve(
    injected.apiUrl,
    import.meta.env.VITE_API_URL,
    "http://localhost:3000"
  ),
  googleClientId: resolve(
    injected.googleClientId,
    import.meta.env.VITE_GOOGLE_CLIENT_ID,
    ""
  ),
  googleMapsApiKey: resolve(
    injected.googleMapsApiKey,
    import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
    ""
  ),
  useHashRoute:
    resolve(
      injected.useHashRoute,
      import.meta.env.VITE_USE_HASH_ROUTE,
      "false"
    ) === "true",
}
