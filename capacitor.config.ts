import type { CapacitorConfig } from "@capacitor/cli"

const config: CapacitorConfig = {
  appId: "com.mybar.app",
  appName: "My Bar",
  webDir: "dist",
  server: {
    hostname: "localhost",
    androidScheme: "http",
    cleartext: true,
    url: "http://127.0.0.1:5173",
  },
  android: {
    zoomEnabled: false,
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
  },
}

export default config
