import { Outlet, useLocation, useNavigate } from "react-router"
import { AppHeader } from "./app-header"
import { BottomNavigation } from "./bottom-navigation"
import { isMobile } from "react-device-detect"
import { Capacitor } from "@capacitor/core"
import { App as CapacitorApp } from "@capacitor/app"
import { useEffect } from "react"

export function AppLayout() {
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const setupBackButton = async () => {
      if (Capacitor.isNativePlatform()) {
        await CapacitorApp.addListener('backButton', (event) => {
          console.log('Back button pressed: ', event)

          if (location.pathname !== '/') {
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

  const displayBottomNavigation = isMobile || Capacitor.isNativePlatform()

  return (
    <div className="min-h-screen flex flex-col w-full ~bg-muted/50 safe-area-pt" style={{ touchAction: 'pan-y', WebkitOverflowScrolling: 'touch' }}>
      {
        (!displayBottomNavigation) && (
          <AppHeader />
        )
      }
      <div className="w-full mx-auto md:px-8 flex flex-grow flex-col pb-24" style={{ touchAction: 'pan-y', WebkitOverflowScrolling: 'touch' }}>
        <div className="flex flex-grow flex-col">
          <Outlet />
        </div>
      </div>
      {
        (displayBottomNavigation) && (
          <BottomNavigation />
        )
      }
    </div>
  )
}
