import { Home, User, Calendar, Store } from "lucide-react"
import { useNavigate, useLocation } from "react-router-dom"
import { cn } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"
import { useState, useEffect } from "react"
import { useAuth } from "@/hooks/useAuth"

interface BottomNavigationProps {
    className?: string
}

export function BottomNavigation({ className }: BottomNavigationProps) {
    const navigate = useNavigate()
    const location = useLocation()
    const { user } = useAuth()
    const [isVisible, setIsVisible] = useState(true)
    const [lastScrollY, setLastScrollY] = useState(0)

    const navItems = [
        {
            id: "home",
            label: "Accueil",
            icon: Home,
            path: "/",
        },

        {
            id: "events",
            label: "Événements",
            icon: Calendar,
            path: "/events",
        },
        {
            id: "profile",
            label: "Profil",
            icon: User,
            path: "/profile",
        },
    ]

    if (user?.barMembers && user.barMembers.length > 0) {
        navItems.splice(2, 0, {
            id: "my-bar",
            label: "Mon Bar",
            icon: Store,
            path: `/bar/${user.barMembers[0].barId}`,
        })
    }

    const isActive = (path: string) => {
        if (path === "/") {
            return location.pathname === "/"
        }
        return location.pathname.startsWith(path)
    }

    // Gestion du scroll pour masquer/afficher la navigation
    useEffect(() => {
        const handleScroll = () => {
            const currentScrollY = window.scrollY

            // Seuil de scroll pour déclencher l'animation
            const scrollThreshold = 200

            if (currentScrollY > lastScrollY && currentScrollY > scrollThreshold) {
                // Scroll vers le bas - masquer la navigation
                setIsVisible(false)
            } else if (currentScrollY < lastScrollY || currentScrollY <= scrollThreshold) {
                // Scroll vers le haut ou en haut de page - afficher la navigation
                setIsVisible(true)
            }

            setLastScrollY(currentScrollY)
        }

        // Throttle pour optimiser les performances
        let ticking = false
        const throttledHandleScroll = () => {
            if (!ticking) {
                requestAnimationFrame(() => {
                    handleScroll()
                    ticking = false
                })
                ticking = true
            }
        }

        window.addEventListener('scroll', throttledHandleScroll, { passive: true })

        return () => {
            window.removeEventListener('scroll', throttledHandleScroll)
        }
    }, [lastScrollY])

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.nav
                    initial={{ y: 100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 100, opacity: 0 }}
                    transition={{
                        duration: 0.3,
                        ease: "easeInOut"
                    }}
                    className={cn(
                        "floating-nav",
                        "safe-area-pb",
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
                                    "py-2 px-4 transition-colors duration-200",
                                    "min-w-0 flex-1 rounded-xl",
                                    "relative",
                                    active
                                        ? "text-primary bg-primary/10 shadow-sm"
                                        : "text-muted-foreground hover:text-foreground hover:bg-muted/30"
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
                </motion.nav>
            )}
        </AnimatePresence>
    )
}
