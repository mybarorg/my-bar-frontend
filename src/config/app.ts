import { runtimeConfig } from "@/config/runtime"

type AppConfigType = {
  name: string
  author: {
    name: string
  }
}

export const appConfig: AppConfigType = {
  name: import.meta.env.VITE_APP_NAME ?? "MyBar",
  author: {
    name: "MyBar Team",
  },
}

// Résolu au runtime (window.__APP_CONFIG__) avec repli sur .env.* puis défaut.
export const apiUrl = runtimeConfig.apiUrl
