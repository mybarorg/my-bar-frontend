import { Home, MapPin, Menu } from "lucide-react"
import { useNavigate, useLocation } from "react-router-dom"
import { cn } from "@/lib/utils"

interface BottomNavigationProps {
    className?: string
}

export function BottomNavigation({ className }: BottomNavigationProps) {
    const navigate = useNavigate()
    const location = useLocation()

    const navItems = [
        {
            id: "home",
            label: "Accueil",
            icon: Home,
            path: "/",
        },
        {
            id: "map",
            label: "Carte",
            icon: MapPin,
            path: "/map",
        },
        {
            id: "menu",
            label: "Menu",
            icon: Menu,
            path: "/menu",
        },
    ]

    const isActive = (path: string) => {
        if (path === "/") {
            return location.pathname === "/"
        }
        return location.pathname.startsWith(path)
    }

    return (
        <nav
            className={cn(
                "fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur-sm ",
                "flex items-center justify-around py-2 z-50",
                "safe-area-pb bottom-nav-mobile",
                className
            )}
        >
            {navItems.map((item) => {
                const Icon = item.icon
                const active = isActive(item.path)

                return (
                    <button
                        key={item.id}
                        onClick={() => navigate(item.path)}
                        className={cn(
                            "flex flex-col items-center justify-center",
                            "py-2 px-3 transition-colors",
                            "min-w-0 flex-1",
                            active
                                ? "text-primary bg-primary/10"
                                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                        )}
                    >
                        <Icon
                            className={cn(
                                "h-5 w-5 mb-1",
                                active ? "text-primary" : "text-muted-foreground"
                            )}
                        />
                        <span
                            className={cn(
                                "text-xs font-medium",
                                active ? "text-primary" : "text-muted-foreground"
                            )}
                        >
                            {item.label}
                        </span>
                    </button>
                )
            })}
        </nav>
    )
}
