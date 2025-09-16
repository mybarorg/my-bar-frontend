import { useState, useEffect, ReactNode } from "react"
import { LoginResDto } from "@/api/models/LoginResDto"
import { AuthContextType } from "@/types/auth"
import { AuthContext } from "./AuthContext"
import { AuthTokenService } from "@/services/auth-token"

interface AuthProviderProps {
    children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
    const [user, setUser] = useState<LoginResDto | null>(null)
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        // Vérifier si l'utilisateur est déjà connecté au chargement
        const savedUser = localStorage.getItem("user")
        const token = AuthTokenService.getAccessToken()

        if (savedUser && token && !AuthTokenService.isTokenExpired(token)) {
            try {
                const userData = JSON.parse(savedUser)
                setUser(userData)
                // S'assurer que le token est configuré dans OpenAPI
                AuthTokenService.initializeToken()
            } catch (error) {
                console.error("Erreur lors du parsing des données utilisateur:", error)
                localStorage.removeItem("user")
                AuthTokenService.clearTokens()
            }
        } else {
            // Nettoyer les données si le token est expiré ou manquant
            localStorage.removeItem("user")
            AuthTokenService.clearTokens()
        }
        setIsLoading(false)
    }, [])

    const login = (userData: LoginResDto) => {
        setUser(userData)
        localStorage.setItem("user", JSON.stringify(userData))
    }

    const logout = () => {
        setUser(null)
        localStorage.removeItem("user")
        AuthTokenService.clearTokens()
    }

    const value: AuthContextType = {
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
    }

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}