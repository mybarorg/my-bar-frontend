import { useState, useEffect } from "react"
import { useNavigate, useLocation, Link } from "react-router-dom"
import { LoginForm } from "@/components/auth/LoginForm"

export default function Login() {
    const navigate = useNavigate()
    const location = useLocation()
    const [successMessage, setSuccessMessage] = useState<string | null>(null)

    useEffect(() => {
        // Afficher le message de succès d'inscription s'il existe
        if (location.state?.message) {
            setSuccessMessage(location.state.message)
            // Nettoyer l'état de navigation pour éviter de réafficher le message
            navigate(location.pathname, { replace: true })
        }
    }, [location.state, navigate, location.pathname])

    const handleSuccess = () => {
        navigate("/")
    }

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-background to-muted/20 py-8 px-4 sm:px-6 lg:px-8 relative overflow-hidden bg-white">
            {/* Images décoratives en haut - masquées sur mobile */}
            <img
                src="/beer.png"
                alt="Bière décorative"
                className="absolute top-20 -left-20 w-50 h-50 object-contain transform rotate-25 z-0"

            />

            <img
                src="/drink.png"
                alt="Verre décoratif"
                className="absolute top-10 -right-18 w-40 h-40 object-contain transform -rotate-30 z-0"
            />

            {/* Titre principal - responsive */}
            <h1 className="text-6xl md:text-6xl font-bold text-center mb-6 md:mb-8 text-foreground z-10">
                Connexion
            </h1>

            {/* Description */}
            <p className="text-center text-muted-foreground mb-8 max-w-md px-4">
                Entrez vos identifiants pour accéder à votre compte
            </p>

            {successMessage && (
                <div className="w-full max-w-md mb-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-md p-3">
                    <p className="text-sm text-green-600 dark:text-green-400">{successMessage}</p>
                </div>
            )}

            <LoginForm onSuccess={handleSuccess} />

            {/* Lien vers l'inscription */}
            <div className="text-center mt-6">
                <p className="text-sm text-muted-foreground">
                    Pas encore de compte ?{" "}
                    <Link
                        to="/register"
                        className="font-medium text-primary hover:text-primary/80"
                    >
                        Créer un compte
                    </Link>
                </p>
            </div>
        </div>
    )
}