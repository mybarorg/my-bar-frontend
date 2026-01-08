import { useState, useEffect, ReactNode } from "react"
import { UserResDto } from "@/api/models/UserResDto"
import { AuthContextType } from "@/types/auth"
import { AuthContext } from "./AuthContext"
import { AuthTokenService } from "@/services/auth-token"
import { apiService } from "@/services/api"

interface AuthProviderProps {
    children: ReactNode
}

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
                    console.error("Erreur lors de la récupération des données utilisateur:", error)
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

    const login = (userData: UserResDto) => {
        setUser(userData)
        localStorage.setItem("user", JSON.stringify(userData))
    }

    const logout = () => {
        setUser(null)
        localStorage.removeItem("user")
        AuthTokenService.clearTokens()
    }

    const refreshProfile = async () => {
        try {
            const userData = await apiService.getCurrentUser()
            setUser(userData)
            localStorage.setItem("user", JSON.stringify(userData))
        } catch (error) {
            console.error("Failed to refresh profile", error)
        }
    }

    const value: AuthContextType = {
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        refreshProfile,
    }

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}