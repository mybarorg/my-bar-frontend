import { useState, useEffect } from "react"
import { useNavigate, useLocation, Link } from "react-router-dom"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { GoogleLogin, CredentialResponse } from "@react-oauth/google"
import { useAuth } from "@/hooks/useAuth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { loginSchema, type LoginFormData } from "@/schemas/auth"
import { GoogleLoginResponseOnline, SocialLogin } from "@capgo/capacitor-social-login"
import { Capacitor } from "@capacitor/core"

export default function Login() {
    const navigate = useNavigate()
    const location = useLocation()
    const { login, loginWithGoogle, isLoading, error, clearError } = useAuth()
    const [successMessage, setSuccessMessage] = useState<string | null>(null)

    const form = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    })

    useEffect(() => {
        // Afficher le message de succès d'inscription s'il existe
        if (location.state?.message) {
            setSuccessMessage(location.state.message)
            // Nettoyer l'état de navigation pour éviter de réafficher le message
            navigate(location.pathname, { replace: true })
        }
    }, [location.state, navigate, location.pathname])

    const onSubmit = async (data: LoginFormData) => {
        clearError()
        try {
            await login(data)
            navigate("/")
        } catch (err) {
            console.error("Erreur lors de la connexion:", err)
        }
    }

    const handleGoogleSuccess = async (credentialResponse: CredentialResponse) => {
        if (!credentialResponse.credential) {
            console.error("Aucun token reçu de Google")
            return
        }

        try {
            console.log('credentialResponse', credentialResponse)
            await loginWithGoogle(credentialResponse.credential)
            navigate("/")
        } catch (err) {
            console.error("Erreur lors de la connexion Google:", err)
        }
    }

    const handleGoogleError = () => {
        console.error("Erreur lors de la connexion Google")
    }

    const logInNativeWithGoogle = async () => {
        try {
            const res = await SocialLogin.login({
                provider: 'google',
                options: {
                    scopes: ['email', 'profile'],
                },
            });

            console.log('res', JSON.stringify(res, null, 2))
            await loginWithGoogle((res.result as GoogleLoginResponseOnline)?.idToken ?? '')
            navigate("/")
        } catch (err) {
            console.error("Erreur lors de la connexion Google:", err)
        }


    }

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-background to-muted/20 py-8 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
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

            {/* Formulaire sans card */}
            <div className="w-full max-w-md z-10 space-y-6">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        {successMessage && (
                            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-md p-3">
                                <p className="text-sm text-green-600 dark:text-green-400">{successMessage}</p>
                            </div>
                        )}
                        {error && (
                            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md p-3">
                                <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                            </div>
                        )}

                        <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Email</FormLabel>
                                    <FormControl>
                                        <Input
                                            type="email"
                                            placeholder="votre@email.com"
                                            disabled={isLoading}
                                            className="h-12"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="password"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Mot de passe</FormLabel>
                                    <FormControl>
                                        <Input
                                            type="password"
                                            placeholder="••••••••"
                                            disabled={isLoading}
                                            className="h-12"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <Button
                            type="submit"
                            className="w-full h-12 text-lg"
                            disabled={isLoading}
                        >
                            {isLoading ? "Connexion..." : "Se connecter"}
                        </Button>
                    </form>
                </Form>

                {/* Divider avec bouton Google */}
                <div className="space-y-4">
                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <Separator className="w-full" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-background px-2 text-muted-foreground">
                                Ou continuer avec
                            </span>
                        </div>
                    </div>

                    <div className="w-full flex justify-center">
                        {
                            Capacitor.isNativePlatform() ? (
                                <Button
                                    onClick={logInNativeWithGoogle}
                                    variant="outline"
                                    className="flex items-center gap-2 h-12 px-6 w-full"
                                >
                                    <img src="/icons/google.png" alt="Google" className="w-5 h-5" />
                                    <span>Se connecter avec Google</span>
                                </Button>
                            ) : (
                                <GoogleLogin
                                    onSuccess={handleGoogleSuccess}
                                    onError={handleGoogleError}
                                    useOneTap={false}
                                    theme="outline"
                                    size="large"
                                    i18nIsDynamicList
                                    ux_mode="popup"
                                    width={window.innerWidth * 0.8}
                                    text="continue_with"
                                    shape="circle"
                                    logo_alignment="left"
                                />
                            )
                        }
                    </div>
                </div>

                {/* Lien vers l'inscription */}
                <div className="text-center">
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
        </div>
    )
}