/* eslint-disable @typescript-eslint/no-explicit-any */
import { BrowserRouter, HashRouter } from "react-router"
import { GoogleOAuthProvider } from "@react-oauth/google"
import { ThemeProvider } from "@/contexts/ThemeContext"
import Router from "@/Router"
import { SocialLogin } from "@capgo/capacitor-social-login"
import { useEffect } from "react"
import { StatusBar, Style } from "@capacitor/status-bar"
import { Capacitor } from "@capacitor/core"
import { PushNotifications } from "@capacitor/push-notifications"
import { apiUrl } from "@/config/app"
import { Toaster } from "sonner"

const AppRouter =
  import.meta.env.VITE_USE_HASH_ROUTE === "true" ? HashRouter : BrowserRouter

export default function App() {
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID

  if (!googleClientId) {
    console.warn(
      "VITE_GOOGLE_CLIENT_ID n'est pas défini dans les variables d'environnement"
    )
  }

  const initialiseSocialLogin = async () => {
    await SocialLogin.initialize({
      google: {
        webClientId:
          "479729038685-1vabc27ugk365ec5fsmls2n3odua59ii.apps.googleusercontent.com", // Required for Android and Web
        iOSClientId:
          "479729038685-0d4jeqdev463rj76k0ljv6al6qfchmak.apps.googleusercontent.com", // Required for iOS
        iOSServerClientId:
          "479729038685-1vabc27ugk365ec5fsmls2n3odua59ii.apps.googleusercontent.com", // Required for iOS offline mode and server authorization (same as webClientId)
        mode: "online", // 'online' or 'offline'
        redirectUrl: `${apiUrl}/api/v1/auth/google/callback`,
      },
    })
  }

  const initializeStatusBar = async () => {
    if (Capacitor.isNativePlatform()) {
      await StatusBar.setStyle({ style: Style.Default })
    }
  }

  const initializePushNotifications = async () => {
    if (Capacitor.isNativePlatform()) {
      try {
        // Demander les permissions
        const permStatus = await PushNotifications.requestPermissions()
        console.log("Permissions push notifications:", permStatus)

        if (permStatus.receive === "granted") {
          // Enregistrer pour recevoir les notifications
          await PushNotifications.register()
          console.log("Push notifications enregistrées avec succès")

          // Listener pour l'enregistrement
          PushNotifications.addListener("registration", token => {
            console.log("Token de notification push:", token.value)
            // Ici vous pouvez envoyer le token à votre serveur
            // await apiService.updatePushToken(token.value)
          })

          // Listener pour les erreurs d'enregistrement
          PushNotifications.addListener("registrationError", error => {
            console.error(
              "Erreur lors de l'enregistrement des notifications:",
              error
            )
          })

          // Listener pour les notifications reçues
          PushNotifications.addListener(
            "pushNotificationReceived",
            notification => {
              console.log("Notification reçue:", notification)
            }
          )

          // Listener pour les notifications cliquées
          PushNotifications.addListener(
            "pushNotificationActionPerformed",
            notification => {
              console.log("Notification cliquée:", notification)
            }
          )
        } else {
          console.log("Permissions push notifications refusées")
        }
      } catch (error) {
        console.error(
          "Erreur lors de l'initialisation des notifications push:",
          error
        )
      }
    }
  }

  useEffect(() => {
    initialiseSocialLogin()
    initializeStatusBar()
    initializePushNotifications()

    if (Capacitor.isNativePlatform()) {
      document.documentElement.classList.add("capacitor-native")
    }

    // Initialize Safe Area
    if (Capacitor.isNativePlatform()) {
      import("@capacitor-community/safe-area").then(({ SafeArea }) => {
        ;(SafeArea as any)
          .enable({
            config: {
              customColorsForSystemBars: true,
              statusBarColor: "#00000000",
              navigationBarColor: "#00000000",
              offsetView: false,
            },
          })
          .catch((err: any) =>
            console.error("Error initializing Safe Area:", err)
          )
      })
    }
  }, [])

  return (
    <GoogleOAuthProvider clientId={googleClientId || ""}>
      <ThemeProvider>
        <AppRouter>
          <Router />
          <Toaster richColors />
        </AppRouter>
      </ThemeProvider>
    </GoogleOAuthProvider>
  )
}
