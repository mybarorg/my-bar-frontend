import { useState, useContext } from "react"
import { AuthContext } from "@/contexts/AuthContext"
import { apiService } from "@/services/api"
import { AuthTokenService } from "@/services/auth-token"
import { LoginReqDto } from "@/api/models/LoginReqDto"
import { RegisterReqDto } from "@/api/models/RegisterReqDto"
import { SocialLogin } from "@capgo/capacitor-social-login"
import { Capacitor } from "@capacitor/core"

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth doit être utilisé dans un AuthProvider")
  }

  const {
    user,
    isAuthenticated,
    isLoading: isContextLoading,
    login,
    logout,
    refreshProfile,
  } = context
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleLogin = async (credentials: LoginReqDto) => {
    setIsLoading(true)
    setError(null)

    try {
      const loginResponse = await apiService.login(credentials)

      try {
        const userInfo = await apiService.getCurrentUser()
        login(userInfo)
      } catch (userError) {
        AuthTokenService.clearTokens()
        throw userError
      }

      return loginResponse
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Une erreur est survenue"
      setError(errorMessage)
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const handleRegister = async (userData: RegisterReqDto) => {
    setIsLoading(true)
    setError(null)

    try {
      await apiService.register(userData)
      // Après l'inscription, on peut automatiquement connecter l'utilisateur
      // ou rediriger vers la page de login
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Une erreur est survenue"
      setError(errorMessage)
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const handleGoogleLogin = async (googleToken: string) => {
    setIsLoading(true)
    setError(null)

    try {
      const loginResponse = await apiService.loginWithGoogle(googleToken)

      try {
        const userInfo = await apiService.getCurrentUser()
        login(userInfo)
      } catch (userError) {
        AuthTokenService.clearTokens()
        throw userError
      }

      return loginResponse
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Erreur lors de la connexion Google"
      setError(errorMessage)
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogout = async () => {
    setIsLoading(true)
    try {
      // Déconnexion du serveur
      await apiService.logout()

      // Déconnexion du provider Google si on est sur une plateforme native
      if (Capacitor.isNativePlatform()) {
        try {
          await SocialLogin.logout({ provider: "google" })
        } catch (googleLogoutError) {
          console.warn(
            "Erreur lors de la déconnexion Google:",
            googleLogoutError
          )
          // On continue même si la déconnexion Google échoue
        }
      }
    } catch (err) {
      console.error("Erreur lors de la déconnexion:", err)
    } finally {
      logout()
      setIsLoading(false)
    }
  }

  const clearError = () => setError(null)

  return {
    user,
    isAuthenticated,
    isLoading: isContextLoading || isLoading,
    error,
    login: handleLogin,
    register: handleRegister,
    loginWithGoogle: handleGoogleLogin,
    logout: handleLogout,
    refreshProfile,
    clearError,
  }
}
