import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LoginReqDto } from "@/api/models/LoginReqDto"

export default function Login() {
    const navigate = useNavigate()
    const { login, isLoading, error, clearError } = useAuth()
    const [formData, setFormData] = useState<LoginReqDto>({
        email: "",
        password: "",
    })
    const [validationErrors, setValidationErrors] = useState<Partial<LoginReqDto>>({})

    const validateForm = (): boolean => {
        const errors: Partial<LoginReqDto> = {}

        if (!formData.email) {
            errors.email = "L'email est requis"
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            errors.email = "L'email n'est pas valide"
        }

        if (!formData.password) {
            errors.password = "Le mot de passe est requis"
        } else if (formData.password.length < 6) {
            errors.password = "Le mot de passe doit contenir au moins 6 caractères"
        }

        setValidationErrors(errors)
        return Object.keys(errors).length === 0
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        clearError()

        if (!validateForm()) {
            return
        }

        try {
            await login(formData)
            navigate("/")
        } catch (err) {
            // L'erreur est gérée par le hook useAuth
            console.error('Erreur lors de la connexion:', err)
        }
    }

    const handleInputChange = (field: keyof LoginReqDto, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }))
        // Effacer l'erreur de validation pour ce champ
        if (validationErrors[field]) {
            setValidationErrors(prev => ({ ...prev, [field]: undefined }))
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
            <Card className="w-full max-w-md">
                <CardHeader className="space-y-1">
                    <CardTitle className="text-2xl font-bold text-center">Connexion</CardTitle>
                    <CardDescription className="text-center">
                        Entrez vos identifiants pour accéder à votre compte
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {error && (
                            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md p-3">
                                <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                            </div>
                        )}

                        <div className="space-y-2">
                            <label htmlFor="email" className="text-sm font-medium">
                                Email
                            </label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="votre@email.com"
                                value={formData.email}
                                onChange={(e) => handleInputChange("email", e.target.value)}
                                className={validationErrors.email ? "border-red-500" : ""}
                                disabled={isLoading}
                            />
                            {validationErrors.email && (
                                <p className="text-sm text-red-600 dark:text-red-400">{validationErrors.email}</p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="password" className="text-sm font-medium">
                                Mot de passe
                            </label>
                            <Input
                                id="password"
                                type="password"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={(e) => handleInputChange("password", e.target.value)}
                                className={validationErrors.password ? "border-red-500" : ""}
                                disabled={isLoading}
                            />
                            {validationErrors.password && (
                                <p className="text-sm text-red-600 dark:text-red-400">{validationErrors.password}</p>
                            )}
                        </div>

                        <Button
                            type="submit"
                            className="w-full"
                            disabled={isLoading}
                        >
                            {isLoading ? "Connexion..." : "Se connecter"}
                        </Button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            Pas encore de compte ?{" "}
                            <button
                                type="button"
                                className="font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
                                onClick={() => navigate("/register")}
                            >
                                Créer un compte
                            </button>
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}