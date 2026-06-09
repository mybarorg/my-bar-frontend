import { useState, useEffect } from "react"
import { useNavigate, useLocation, Link } from "react-router-dom"
import { LoginForm } from "@/components/auth/LoginForm"
import { useIsMobile } from "@/hooks/use-mobile"

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const isMobile = useIsMobile()
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  useEffect(() => {
    if (location.state?.message) {
      setSuccessMessage(location.state.message)
      navigate(location.pathname, { replace: true })
    }
  }, [location.state, navigate, location.pathname])

  const handleSuccess = () => {
    navigate("/")
  }

  if (isMobile) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <div className="relative h-[220px] w-full shrink-0">
          <img
            src="/login.jpg"
            alt="Bar ambiance"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/30 to-background" />
          <h1 className="absolute bottom-4 left-6 text-3xl font-bold text-white z-10">
            Connexion
          </h1>
        </div>

        <div className="flex flex-col items-center px-4 py-8">
          <p className="text-center text-muted-foreground mb-6 max-w-md">
            Entrez vos identifiants pour accéder à votre compte
          </p>

          {successMessage && (
            <div className="w-full max-w-md mb-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-md p-3">
              <p className="text-sm text-green-600 dark:text-green-400">
                {successMessage}
              </p>
            </div>
          )}

          <LoginForm onSuccess={handleSuccess} />

          <p className="text-center mt-6 text-sm text-muted-foreground">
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

  return (
    <div className="h-screen flex">
      <div className="flex-1 flex flex-col items-center justify-center px-8 py-12 overflow-y-auto">
        <div className="w-full max-w-md">
          <h1 className="text-5xl font-bold mb-3 text-foreground">Connexion</h1>

          <p className="text-muted-foreground mb-8">
            Entrez vos identifiants pour accéder à votre compte
          </p>

          {successMessage && (
            <div className="mb-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-md p-3">
              <p className="text-sm text-green-600 dark:text-green-400">
                {successMessage}
              </p>
            </div>
          )}

          <LoginForm onSuccess={handleSuccess} />

          <p className="text-center mt-6 text-sm text-muted-foreground">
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

      <div className="hidden lg:flex flex-1 relative">
        <img
          src="/login.jpg"
          alt="Bar ambiance"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-transparent to-transparent" />
      </div>
    </div>
  )
}
