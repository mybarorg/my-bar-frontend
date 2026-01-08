
import { useState, useEffect } from "react"
import { useNavigate, Link } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import { useAuth } from "@/hooks/useAuth"
import { Preferences } from "@capacitor/preferences"
import { apiService } from "@/services/api"
import { Button } from "@/components/ui/button"
import { LoginForm } from "@/components/auth/LoginForm"
import { NotificationStep } from "@/components/onboarding/NotificationStep"
import { GeolocationStep } from "@/components/onboarding/GeolocationStep"
import { DrinkPreferenceStep } from "@/components/onboarding/DrinkPreferenceStep"
import { BarStyleStep } from "@/components/onboarding/BarStyleStep"
import { X } from "lucide-react"

type Step = "WELCOME" | "NOTIFICATIONS" | "GEOLOCATION" | "DRINKS" | "STYLES"

export default function OnboardingPage() {
    const navigate = useNavigate()
    const { isAuthenticated, user, refreshProfile } = useAuth()
    const [step, setStep] = useState<Step>("WELCOME")
    const [isGuest, setIsGuest] = useState(false)

    useEffect(() => {
        const checkOnboarding = async () => {
            if (isAuthenticated && user?.isOnboarded) {
                navigate("/", { replace: true })
                return
            }

            const { value } = await Preferences.get({ key: "isOnboarded" })
            if (value === "true" && !isAuthenticated) {
                // If guest and already onboarded locally, go home
            }
        }
        checkOnboarding()
    }, [isAuthenticated, user, navigate])

    const handleLoginSuccess = () => {
        setStep("NOTIFICATIONS")
    }

    const handleGuest = () => {
        setIsGuest(true)
        setStep("NOTIFICATIONS")
    }

    const nextStep = async () => {
        if (step === "NOTIFICATIONS") {
            setStep("GEOLOCATION")
        } else if (step === "GEOLOCATION") {
            if (isAuthenticated && !isGuest) {
                setStep("DRINKS")
            } else {
                await finishOnboarding()
            }
        } else if (step === "DRINKS") {
            setStep("STYLES")
        } else if (step === "STYLES") {
            await finishOnboarding()
        }
    }

    const finishOnboarding = async () => {
        try {
            if (isAuthenticated && !isGuest) {
                await apiService.updateOnboardingStatus(true)
                await refreshProfile()
            } else {
                await Preferences.set({ key: "isOnboarded", value: "true" })
            }
            navigate("/", { replace: true })
        } catch (error) {
            console.error("Failed to finish onboarding", error)
            navigate("/", { replace: true })
        }
    }

    const renderStep = () => {
        switch (step) {
            case "WELCOME":
                return (
                    <div className="w-full flex flex-col items-center">
                        <div className="mb-8 text-center pt-10">
                            {/* Matches Login.tsx h1 */}
                            <h1 className="text-6xl md:text-6xl font-bold text-center mb-6 md:mb-8 text-foreground z-10">
                                Connexion
                            </h1>
                            <p className="text-center text-muted-foreground mb-4 max-w-md px-4">
                                Entrez vos identifiants pour accéder à votre compte
                            </p>
                        </div>

                        <div className="w-full">
                            <LoginForm onSuccess={handleLoginSuccess} />
                        </div>

                        <div className="text-center mt-6">
                            <p className="text-sm text-muted-foreground mb-4">
                                Pas encore de compte ?{" "}
                                <Link
                                    to="/register"
                                    className="font-medium text-primary hover:text-primary/80"
                                >
                                    Créer un compte
                                </Link>
                            </p>
                            <Button variant="link" onClick={handleGuest}>
                                Continuer sans compte
                            </Button>
                        </div>
                    </div>
                )
            case "NOTIFICATIONS":
                return <NotificationStep onNext={nextStep} />
            case "GEOLOCATION":
                return <GeolocationStep onNext={nextStep} />
            case "DRINKS":
                return <DrinkPreferenceStep onNext={nextStep} />
            case "STYLES":
                return <BarStyleStep onNext={nextStep} />
            default:
                return null
        }
    }

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-background to-muted/20 relative overflow-hidden">
            {/* Background Images - Matched with Login.tsx */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
                <img
                    src="/beer.png"
                    alt="Bière décorative"
                    className="absolute top-20 -left-20 w-50 h-50 object-contain transform rotate-25 z-0 opacity-100"
                />
                <img
                    src="/drink.png"
                    alt="Verre décoratif"
                    className="absolute top-10 -right-18 w-40 h-40 object-contain transform -rotate-30 z-0 opacity-100"
                />
            </div>

            <div className="w-full max-w-md z-10 flex flex-col relative px-4 text-center">
                {/* Close/Guest Button Top Right - Only visible on Welcome? OR always? User said "User can close". */}
                {step === "WELCOME" && (
                    <div className="absolute -top-30 right-0 z-20">
                        <Button variant="ghost" size="icon" onClick={handleGuest}>
                            <X className="h-6 w-6" />
                        </Button>
                    </div>
                )}

                <AnimatePresence mode="wait">
                    <motion.div
                        key={step}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.3 }}
                        className={`flex-1 flex flex-col ${step !== "WELCOME" ? "bg-card/80 backdrop-blur-sm sm:border sm:shadow-lg sm:rounded-xl p-6 min-h-[500px]" : ""}`}
                    >
                        {renderStep()}
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Stepper Indicator */}
            {step !== "WELCOME" && (
                <div className="fixed bottom-8 flex space-x-2 z-20">
                    {[1, 2, 3, 4].map((i) => {
                        const totalSteps = (isAuthenticated && !isGuest) ? 4 : 2;
                        if (i > totalSteps) return null;

                        let active = false;
                        if (step === "NOTIFICATIONS" && i === 1) active = true;
                        if (step === "GEOLOCATION" && i === 2) active = true;
                        if (step === "DRINKS" && i === 3) active = true;
                        if (step === "STYLES" && i === 4) active = true;

                        return (
                            <div
                                key={i}
                                className={`h-2 rounded-full transition-all duration-300 ${active ? "w-8 bg-primary" : "w-2 bg-muted-foreground/30"}`}
                            />
                        )
                    })}
                </div>
            )}
        </div>
    )
}
