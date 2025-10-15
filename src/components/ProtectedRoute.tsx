import { ReactNode } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"

interface ProtectedRouteProps {
    children: ReactNode
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
    const { isAuthenticated, isLoading } = useAuth()
    const navigate = useNavigate()
    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900 dark:border-gray-100"></div>
            </div>
        )
    }

    if (!isAuthenticated) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center gap-6 bg-gray-50 dark:bg-gray-900 p-4">
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                        Connexion requise
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400 max-w-md">
                        Pour accéder à cette page, vous devez être connecté à votre compte.
                    </p>
                </div>

                <button
                    onClick={() => navigate("/login")}
                    className="px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium 
                         hover:bg-primary/90 transition-colors
                         flex items-center gap-2"
                >
                    Se connecter
                </button>
            </div>
        )
    }

    return <>{children}</>
}