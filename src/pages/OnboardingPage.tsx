import { useState, useEffect } from "react"
import { useNavigate, Link } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import { useAuth } from "@/hooks/useAuth"
import { useIsMobile } from "@/hooks/use-mobile"
import { Preferences } from "@capacitor/preferences"
import { apiService } from "@/services/api"
import { Button } from "@/components/ui/button"
import { LoginForm } from "@/components/auth/LoginForm"
import { NotificationStep } from "@/components/onboarding/NotificationStep"
import { GeolocationStep } from "@/components/onboarding/GeolocationStep"
import { DrinkPreferenceStep } from "@/components/onboarding/DrinkPreferenceStep"
import { BarStyleStep } from "@/components/onboarding/BarStyleStep"
type Step = "WELCOME" | "NOTIFICATIONS" | "GEOLOCATION" | "DRINKS" | "STYLES"

export default function OnboardingPage() {
  const navigate = useNavigate()
  const isMobile = useIsMobile()
  const { isAuthenticated, user, refreshProfile } = useAuth()
  const [step, setStep] = useState<Step>("WELCOME")
  const [isGuest, setIsGuest] = useState(false)

  useEffect(() => {
    const checkOnboarding = async () => {
      if (isAuthenticated && user?.isOnboarded) {
        navigate("/", { replace: true })
        return
      }

      if (isAuthenticated && !user?.isOnboarded) {
        setStep("NOTIFICATIONS")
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
        await apiService.users.userControllerUpdateOnboardingStatusV1({
          requestBody: { isOnboarded: true },
        })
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
        return null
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

  if (step === "WELCOME") {
    if (isMobile) {
      return (
        <div className="min-h-screen flex flex-col bg-background">
          <div className="relative h-[220px] w-full shrink-0">
            <img
              src="/login.jpg"
              alt="Bar ambiance"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="flex flex-col items-center px-4 pt-6 pb-8 -mt-6 rounded-t-3xl bg-background relative z-10">
            <h1 className="text-3xl font-bold mb-2">Connexion</h1>
            <p className="text-center text-muted-foreground mb-6 max-w-md">
              Entrez vos identifiants pour accéder à votre compte
            </p>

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
        </div>
      )
    }

    return (
      <div className="h-screen flex">
        <div className="w-full lg:w-3/5 flex flex-col items-center justify-center px-8 py-12 overflow-y-auto">
          <div className="w-full max-w-md">
            <h1 className="text-5xl font-bold mb-3 text-foreground">
              Connexion
            </h1>

            <p className="text-muted-foreground mb-8">
              Entrez vos identifiants pour accéder à votre compte
            </p>

            <LoginForm onSuccess={handleLoginSuccess} />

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

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-background to-muted/20">
      <div className="w-full max-w-md z-10 flex flex-col relative px-4 text-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="flex-1 flex flex-col bg-card/80 backdrop-blur-sm sm:border sm:shadow-lg sm:rounded-xl p-6"
          >
            {renderStep()}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-6 flex space-x-2 z-20">
        {[1, 2, 3, 4].map(i => {
          const totalSteps = isAuthenticated && !isGuest ? 4 : 2
          if (i > totalSteps) return null

          let active = false
          if (step === "NOTIFICATIONS" && i === 1) active = true
          if (step === "GEOLOCATION" && i === 2) active = true
          if (step === "DRINKS" && i === 3) active = true
          if (step === "STYLES" && i === 4) active = true

          return (
            <div
              key={`onboarding-step-${i}`}
              className={`h-2 rounded-full transition-all duration-300 ${active ? "w-8 bg-primary" : "w-2 bg-muted-foreground/30"}`}
            />
          )
        })}
      </div>
    </div>
  )
}
