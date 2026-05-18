import { Outlet, useLocation, useNavigate } from "react-router"
import { AppHeader } from "./app-header"
import { BottomNavigation } from "./bottom-navigation"
import { isMobile } from "react-device-detect"
import { Capacitor } from "@capacitor/core"
import { App as CapacitorApp } from "@capacitor/app"
import { useEffect, useState } from "react"
import { useAuth } from "@/hooks/useAuth"
import { Preferences } from "@capacitor/preferences"

export function AppLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { isAuthenticated, user, isLoading: isAuthLoading } = useAuth()
  const [isCheckingOnboarding, setIsCheckingOnboarding] = useState(true)

  // Onboarding Guard
  useEffect(() => {
    const checkOnboarding = async () => {
      // Wait for auth to initialize
      if (isAuthLoading) return

      // Whitelist routes that don't require onboarding
      if (["/onboarding", "/login", "/register"].includes(location.pathname)) {
        setIsCheckingOnboarding(false)
        return
      }

      let onboarded = false

      if (isAuthenticated) {
        onboarded = !!user?.isOnboarded
      } else {
        const { value } = await Preferences.get({ key: "isOnboarded" })
        onboarded = value === "true"
      }

      if (!onboarded) {
        navigate("/onboarding", { replace: true })
      }
      setIsCheckingOnboarding(false)
    }

    checkOnboarding()
  }, [isAuthenticated, user, isAuthLoading, navigate])

  // Back Button Logic
  useEffect(() => {
    const setupBackButton = async () => {
      if (Capacitor.isNativePlatform()) {
        await CapacitorApp.addListener("backButton", event => {
          console.log("Back button pressed: ", event)

          if (location.pathname !== "/") {
            navigate(-1)
          } else {
            CapacitorApp.exitApp()
          }
        })
      }
    }

    setupBackButton()

    return () => {
      if (Capacitor.isNativePlatform()) {
        CapacitorApp.removeAllListeners()
      }
    }
  }, [location.pathname, navigate])

  if (isAuthLoading || isCheckingOnboarding) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  const displayBottomNavigation = isMobile || Capacitor.isNativePlatform()
  const isNativeShell = Capacitor.isNativePlatform()

  return (
    <div
      className={
        isNativeShell
          ? "flex min-h-0 flex-1 flex-col w-full bg-muted/50 safe-area-pt"
          : "min-h-screen flex flex-col w-full bg-muted/50 safe-area-pt"
      }
      style={{ touchAction: "pan-y", WebkitOverflowScrolling: "touch" }}
    >
      {!displayBottomNavigation && <AppHeader />}
      <div
        className={
          isNativeShell
            ? "w-full mx-auto md:px-8 flex flex-1 min-h-0 flex-col pb-24"
            : "w-full mx-auto md:px-8 flex flex-grow flex-col pb-24"
        }
        style={{ touchAction: "pan-y", WebkitOverflowScrolling: "touch" }}
      >
        <div
          className={
            isNativeShell ? "flex w-full flex-col" : "flex flex-grow flex-col"
          }
        >
          <Outlet />
        </div>
      </div>
      {displayBottomNavigation && <BottomNavigation />}
    </div>
  )
}
