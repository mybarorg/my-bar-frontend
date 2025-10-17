import type { CapacitorConfig } from "@capacitor/cli"

const config: CapacitorConfig = {
  appId: "com.mybar.app",
  appName: "My Bar",
  webDir: "dist",
  zoomEnabled: false,
  server: {
    hostname: "localhost",
    androidScheme: "http",
    cleartext: true,
    url: "http://127.0.0.1:5173",
  },
  android: {
    allowMixedContent: true,
    webContentsDebuggingEnabled: true,
    resolveServiceWorkerRequests: false,
  },
  plugins: {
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
