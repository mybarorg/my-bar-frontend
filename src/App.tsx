import { BrowserRouter, HashRouter } from "react-router"
import { GoogleOAuthProvider } from "@react-oauth/google"
import { ThemeProvider } from "./contexts/ThemeContext"
import Router from "./Router"
import { SocialLogin } from "@capgo/capacitor-social-login"
import { useEffect } from "react"
import { StatusBar, Style } from "@capacitor/status-bar"
import { Capacitor } from "@capacitor/core"

const AppRouter =
  import.meta.env.VITE_USE_HASH_ROUTE === "true" ? HashRouter : BrowserRouter

export default function App() {
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID

  if (!googleClientId) {
    console.warn("VITE_GOOGLE_CLIENT_ID n'est pas défini dans les variables d'environnement")
  }


  const initialiseSocialLogin = async () => {
    await SocialLogin.initialize({
      google: {
        webClientId: '479729038685-1vabc27ugk365ec5fsmls2n3odua59ii.apps.googleusercontent.com',        // Required for Android and Web
        iOSClientId: '479729038685-0d4jeqdev463rj76k0ljv6al6qfchmak.apps.googleusercontent.com',        // Required for iOS
        iOSServerClientId: '479729038685-1vabc27ugk365ec5fsmls2n3odua59ii.apps.googleusercontent.com',  // Required for iOS offline mode and server authorization (same as webClientId)
        mode: 'online',  // 'online' or 'offline'
        redirectUrl: "http://localhost:3000/api/v1/auth/google/callback",
      }
    });
  }

  const initializeStatusBar = async () => {
    if (Capacitor.isNativePlatform()) {
      await StatusBar.setStyle({ style: Style.Dark })
      await StatusBar.setBackgroundColor({ color: '#000000' })
    }
  }

  useEffect(() => {
    initialiseSocialLogin()
    initializeStatusBar()
  }, [])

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
