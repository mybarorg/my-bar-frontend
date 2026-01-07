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

export const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000"
