import { Outlet } from "react-router"
import { AppHeader } from "./app-header"
import { BottomNavigation } from "./bottom-navigation"

export function AppLayout() {
  return (
    <div className="min-h-screen flex flex-col w-full ~bg-muted/50">
      <AppHeader />
      <div className="w-full mx-auto md:px-8 flex flex-grow flex-col pb-24">
        <div className="flex flex-grow flex-col">
          <Outlet />
        </div>
      </div>
      <BottomNavigation />
    </div>
  )
}
