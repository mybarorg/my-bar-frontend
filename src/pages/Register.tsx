import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useNavigate, Link } from "react-router-dom"
import { GoogleLogin, CredentialResponse } from "@react-oauth/google"
import { useAuth } from "@/hooks/useAuth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { registerSchema, type RegisterFormData } from "@/schemas/auth"
import { Capacitor } from "@capacitor/core"
import { GoogleNativeButton } from "@/components/ui/google-native-button"
import {
  GoogleLoginResponseOnline,
  SocialLogin,
} from "@capgo/capacitor-social-login"

export default function Register() {
  const navigate = useNavigate()
  const { register, login, loginWithGoogle, isLoading, error, clearError } =
    useAuth()

  const form = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
      bio: "",
    },
  })

  const onSubmit = async (data: RegisterFormData) => {
    clearError()
    try {
      await register(data)
      await login({ email: data.email, password: data.password })
      navigate("/")
    } catch (err) {
      console.error("Erreur lors de l'inscription:", err)
    }
  }

  const handleGoogleSuccess = async (
    credentialResponse: CredentialResponse
  ) => {
    if (!credentialResponse.credential) {
      console.error("Aucun token reçu de Google")
      return
    }

    try {
      await loginWithGoogle(credentialResponse.credential)
      navigate("/")
    } catch (err) {
      console.error("Erreur lors de l'inscription Google:", err)
    }
  }

  const handleGoogleError = () => {
    console.error("Erreur lors de l'inscription Google")
  }

  const logInNativeWithGoogle = async () => {
    try {
      const res = await SocialLogin.login({
        provider: "google",
        options: {
          scopes: ["email", "profile"],
        },
      })

      await loginWithGoogle(
        (res.result as GoogleLoginResponseOnline)?.idToken ?? ""
      )
      navigate("/")
    } catch (err) {
      console.error("Erreur lors de la connexion Google:", err)
    }
  }

  return (
    <div className="h-screen flex">
      <div className="w-full lg:w-3/5 flex flex-col items-center justify-center px-8 py-12 overflow-y-auto">
        <div className="w-full max-w-md space-y-6">
          <div className="flex flex-col items-center text-center">
            <h1 className="text-4xl lg:text-5xl font-bold mb-3 text-foreground">
              Inscription
            </h1>
            <p className="text-muted-foreground">
              Créez votre compte pour rejoindre notre communauté
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md p-3">
                  <p className="text-sm text-red-600 dark:text-red-400">
                    {error}
                  </p>
                </div>
              )}

              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nom d'utilisateur</FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        placeholder="votre_nom_utilisateur"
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
                    <FormDescription className="text-xs">
                      6 caractères minimum. Caractères autorisés : lettres,
                      chiffres, ! # $ % & * @ ^
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirmer le mot de passe</FormLabel>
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

              <FormField
                control={form.control}
                name="bio"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bio (optionnel)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Parlez-nous de vous..."
                        disabled={isLoading}
                        className="min-h-[50px]"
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
                {isLoading ? "Création du compte..." : "Créer un compte"}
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
              {Capacitor.isNativePlatform() ? (
                <GoogleNativeButton
                  onClick={logInNativeWithGoogle}
                  label="Se connecter avec Google"
                />
              ) : (
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={handleGoogleError}
                  useOneTap={false}
                  theme="outline"
                  size="large"
                  i18nIsDynamicList
                  ux_mode="popup"
                  width={globalThis.innerWidth * 0.8}
                  text="signup_with"
                  shape="circle"
                  logo_alignment="left"
                />
              )}
            </div>
          </div>

          {/* Lien vers la connexion */}
          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              Vous avez déjà un compte ?{" "}
              <Link
                to="/login"
                className="font-medium text-primary hover:text-primary/80"
              >
                Se connecter
              </Link>
            </p>
          </div>
        </div>
      </div>

      <div className="hidden lg:flex w-2/5 relative pt-4 pr-4 pb-4">
        <div className="h-full w-full overflow-hidden rounded-3xl bg-[#3150D5]">
          <img
            src="/login.png"
            alt="Bar ambiance"
            className="h-full w-full object-cover scale-100 xl:scale-110"
          />
        </div>
      </div>
    </div>
  )
}
