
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
import { GoogleNativeButton } from "@/components/ui/google-native-button"

interface LoginFormProps {
    onSuccess: () => void;
}

export function LoginForm({ onSuccess }: LoginFormProps) {
    const { login, loginWithGoogle, isLoading, error, clearError } = useAuth()

    const form = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    })

    const onSubmit = async (data: LoginFormData) => {
        clearError()
        try {
            await login(data)
            onSuccess()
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
            await loginWithGoogle(credentialResponse.credential)
            onSuccess()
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

            await loginWithGoogle((res.result as GoogleLoginResponseOnline)?.idToken ?? '')
            onSuccess()
        } catch (err) {
            console.error("Erreur lors de la connexion Google:", err)
        }
    }

    return (
        <div className="w-full max-w-md z-10 space-y-6">
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
                            <GoogleNativeButton onClick={logInNativeWithGoogle} label="Se connecter avec Google" />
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
        </div>
    )
}
