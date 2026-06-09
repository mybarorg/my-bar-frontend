import { useState, useEffect, ReactNode, useMemo, useCallback } from "react"
import { UserResDto } from "@/api/models/UserResDto"
import { AuthContextType } from "@/types/auth"
import { AuthContext } from "./AuthContext"
import { AuthTokenService } from "@/services/auth-token"
import { apiService } from "@/services/api"

type AuthProviderProps = Readonly<{
  children: ReactNode
}>

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<UserResDto | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const initializeAuth = async () => {
      const token = AuthTokenService.getAccessToken()

      if (token && !AuthTokenService.isTokenExpired(token)) {
        try {
          // S'assurer que le token est configuré dans OpenAPI
          AuthTokenService.initializeToken()

          // Récupérer les informations complètes de l'utilisateur
          const userData = await apiService.getCurrentUser()
          setUser(userData)
          localStorage.setItem("user", JSON.stringify(userData))
        } catch (error) {
          console.error(
            "Erreur lors de la récupération des données utilisateur:",
            error
          )
          localStorage.removeItem("user")
          AuthTokenService.clearTokens()
        }
      } else {
        // Nettoyer les données si le token est expiré ou manquant
        localStorage.removeItem("user")
        AuthTokenService.clearTokens()
      }
      setIsLoading(false)
    }

    initializeAuth()
  }, [])

  const login = useCallback((userData: UserResDto) => {
    setUser(userData)
    localStorage.setItem("user", JSON.stringify(userData))
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    localStorage.removeItem("user")
    AuthTokenService.clearTokens()
  }, [])

  const refreshProfile = useCallback(async () => {
    try {
      const userData = await apiService.getCurrentUser()
      setUser(userData)
      localStorage.setItem("user", JSON.stringify(userData))
    } catch (error) {
      console.error("Failed to refresh profile", error)
    }
  }, [])

  useEffect(() => {
    const handleForceLogout = () => {
      setUser(null)
      localStorage.removeItem("user")
    }

    globalThis.addEventListener("auth:logout", handleForceLogout)
    return () =>
      globalThis.removeEventListener("auth:logout", handleForceLogout)
  }, [])

  const value: AuthContextType = useMemo(
    () => ({
      user,
      isAuthenticated: !!user,
      isLoading,
      login,
      logout,
      refreshProfile,
    }),
    [user, isLoading, login, logout, refreshProfile]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
