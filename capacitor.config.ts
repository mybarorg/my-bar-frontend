import type { CapacitorConfig } from "@capacitor/cli"
import { KeyboardResize } from "@capacitor/keyboard"

/** Active uniquement pour `cap run` + live reload Vite ; sinon l’APK charge les fichiers bundlés depuis `dist` (pas localhost:5173). */
const liveReload = process.env.CAPACITOR_LIVE_RELOAD === "true"

const config: CapacitorConfig = {
  appId: "com.mybar.app",
  appName: "My Bar",
  webDir: "dist",
  zoomEnabled: false,
  ...(liveReload
    ? {
        server: {
          hostname: "localhost",
          androidScheme: "http",
          cleartext: true,
          url: "http://127.0.0.1:5173",
        },
      }
    : {}),
  android: {
    allowMixedContent: true,
    webContentsDebuggingEnabled: true,
    resolveServiceWorkerRequests: false,
  },
  plugins: {
    // https://capacitorjs.com/docs/apis/keyboard — évite bande blanche / resize WebView avec le clavier (Android + StatusBar, iOS body vs vh).
    Keyboard: {
      resize: KeyboardResize.Native,
      resizeOnFullScreen: true,
    },
    StatusBar: {
      style: "DEFAULT",
      backgroundColor: "#000000",
      overlaysWebView: false,
    },
    PushNotifications: {
      presentationOptions: ["badge", "sound", "alert"],
    },
  },
}

export default config
