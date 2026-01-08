
import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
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
    const { isAuthenticated, user } = useAuth()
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
                // navigate("/", { replace: true }) 
                // Commented out: Maybe we want to force login even if guest onboarded before?
                // User requirement: "display login page to force connection... but user can close"
                // So we always show WELCOME step first unless logged in & onboarded.
            }
        }
        checkOnboarding()
    }, [isAuthenticated, user, navigate])

    const handleLoginSuccess = () => {
        // User just logged in.
        // If they are already onboarded (backend), they will be redirected by useEffect?
        // But we want to show the stepper if they are NOT onboarded.
        // We move to next step.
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
                // Ideally refresh user context here, but navigation might trigger re-fetch or we rely on backend next time.
            } else {
                await Preferences.set({ key: "isOnboarded", value: "true" })
            }
            navigate("/", { replace: true })
        } catch (error) {
            console.error("Failed to finish onboarding", error)
            // Navigate anyway?
            navigate("/", { replace: true })
        }
    }

    const renderStep = () => {
        switch (step) {
            case "WELCOME":
                return (
                    <div className="w-full flex flex-col items-center">
                        {/* Close/Guest Button Top Right */}
                        <div className="absolute top-4 right-4 z-20">
                            <Button variant="ghost" size="icon" onClick={handleGuest}>
                                <X className="h-6 w-6" />
                            </Button>
                        </div>

                        <div className="mb-8 text-center pt-10">
                            <h1 className="text-4xl font-black mb-2">Bienvenue !</h1>
                            <p className="text-muted-foreground">Connectez-vous pour une expérience personnalisée.</p>
                        </div>

                        <LoginForm onSuccess={handleLoginSuccess} />

                        <div className="mt-8 text-center">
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
        <div className="min-h-screen flex flex-col items-center justify-center bg-background relative overflow-hidden">
            {/* Decorative Background Elements (reused from original Onboarding) */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
                {step === "WELCOME" && (
                    <>
                        <img src="/beer.png" className="absolute top-20 -left-10 w-32 h-32 opacity-20 rotate-12" alt="" />
                        <img src="/drink.png" className="absolute bottom-20 -right-10 w-40 h-40 opacity-20 -rotate-12" alt="" />
                    </>
                )}
            </div>

            <div className="w-full max-w-md z-10 bg-card/80 backdrop-blur-sm sm:border sm:shadow-lg sm:rounded-xl min-h-[500px] flex flex-col">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={step}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.3 }}
                        className="flex-1 flex flex-col"
                    >
                        {renderStep()}
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Stepper Indicator */}
            {step !== "WELCOME" && (
                <div className="fixed bottom-8 flex space-x-2 z-20">
                    {[1, 2, 3, 4].map((i) => {
                        // Logic to hide dots if guest (only 2 steps)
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
