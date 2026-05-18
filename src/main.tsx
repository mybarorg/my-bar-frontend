import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { Capacitor } from "@capacitor/core"
import "./index.css"
import App from "./App.tsx"
import "./i18n"
import { AuthProvider } from "./contexts/AuthContextProvider"

if (Capacitor.isNativePlatform()) {
  document.documentElement.classList.add("capacitor-native")
}

function RootProviders() {
  return (
    <AuthProvider>
      <App />
    </AuthProvider>
  )
}

const rootEl = document.getElementById("root")!

createRoot(rootEl).render(
  <StrictMode>
    {Capacitor.isNativePlatform() ? (
      <div className="native-root-fill flex flex-col flex-1 min-h-0 overflow-hidden">
        <RootProviders />
      </div>
    ) : (
      <RootProviders />
    )}
  </StrictMode>
)
