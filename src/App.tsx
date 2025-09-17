import { BrowserRouter, HashRouter } from "react-router"
import { GoogleOAuthProvider } from "@react-oauth/google"
import { ThemeProvider } from "./contexts/ThemeContext"
import Router from "./Router"

const AppRouter =
  import.meta.env.VITE_USE_HASH_ROUTE === "true" ? HashRouter : BrowserRouter

export default function App() {
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID

  if (!googleClientId) {
    console.warn("VITE_GOOGLE_CLIENT_ID n'est pas défini dans les variables d'environnement")
  }

  return (
    <GoogleOAuthProvider clientId={googleClientId || ""}>
      <ThemeProvider>
        <AppRouter>
          <Router />
        </AppRouter>
      </ThemeProvider>
    </GoogleOAuthProvider>
  )
}
