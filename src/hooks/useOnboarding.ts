import { useState, useEffect } from "react"
import { Preferences } from "@capacitor/preferences"

// Vérifier si c'est la première fois
export const isFirstLaunch = async (): Promise<boolean> => {
  const { value } = await Preferences.get({ key: "hasLaunched" })
  const { value: onboardingCompleted } = await Preferences.get({
    key: "onboarding_completed",
  })

  // Si l'onboarding a été complété, ce n'est pas la première fois
  if (onboardingCompleted === "true") {
    return false
  }

  if (value === null) {
    // Jamais lancé → on enregistre et on retourne true
    await Preferences.set({ key: "hasLaunched", value: "true" })
    return true
  }
  return false
}

export function useOnboarding() {
  const [isFirstTime, setIsFirstTime] = useState<boolean | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const checkFirstLaunch = async () => {
      try {
        const isFirst = await isFirstLaunch()
        setIsFirstTime(isFirst)
      } catch (error) {
        console.error(
          "Erreur lors de la vérification du premier lancement:",
          error
        )
        // En cas d'erreur, on considère que ce n'est pas la première fois
        setIsFirstTime(false)
      } finally {
        setIsLoading(false)
      }
    }

    checkFirstLaunch()
  }, [])

  const markOnboardingComplete = async () => {
    try {
      await Preferences.set({ key: "onboarding_completed", value: "true" })
      setIsFirstTime(false) // Mettre à jour l'état local
    } catch (error) {
      console.error("Erreur lors de la sauvegarde de l'onboarding:", error)
    }
  }

  const resetOnboarding = async () => {
    try {
      await Preferences.remove({ key: "hasLaunched" })
      await Preferences.remove({ key: "onboarding_completed" })
      setIsFirstTime(true)
    } catch (error) {
      console.error(
        "Erreur lors de la réinitialisation de l'onboarding:",
        error
      )
    }
  }

  // Fonction de debug pour vérifier l'état des préférences
  const debugOnboardingState = async () => {
    try {
      const hasLaunched = await Preferences.get({ key: "hasLaunched" })
      const onboardingCompleted = await Preferences.get({
        key: "onboarding_completed",
      })
      console.log("État de l'onboarding:", {
        hasLaunched: hasLaunched.value,
        onboardingCompleted: onboardingCompleted.value,
        isFirstTime,
      })
    } catch (error) {
      console.error("Erreur lors du debug:", error)
    }
  }

  return {
    isFirstTime,
    isLoading,
    markOnboardingComplete,
    resetOnboarding,
    debugOnboardingState,
  }
}
