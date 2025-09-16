import { useState, useContext } from "react"
import { AuthContext } from "@/contexts/AuthContext"
import { apiService } from "@/services/api"
import { LoginReqDto } from "@/api/models/LoginReqDto"
import { RegisterReqDto } from "@/api/models/RegisterReqDto"

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth doit être utilisé dans un AuthProvider")
  }

  const { user, isAuthenticated, login, logout } = context
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleLogin = async (credentials: LoginReqDto) => {
    setIsLoading(true)
    setError(null)

    try {
      const userData = await apiService.login(credentials)
      login(userData)
      return userData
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

  const handleLogout = async () => {
    setIsLoading(true)
    try {
      await apiService.logout()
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
    isLoading,
    error,
    login: handleLogin,
    register: handleRegister,
    logout: handleLogout,
    clearError,
  }
}
