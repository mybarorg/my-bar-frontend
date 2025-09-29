import { useAuth } from "@/hooks/useAuth"
import { Input } from "@/components/ui/input"
import { Search, ArrowLeft, Star, MapPin, Beer } from "lucide-react"
import { MapComponent } from "@/components/Map"
import bars from "@/mocks/bars_mocks"
import { useNavigate } from "react-router-dom"
import { motion } from "motion/react"
import { Sheet } from 'react-modal-sheet'
import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Bar } from "@/types/bar"

export default function MapPage() {
    const { isLoading } = useAuth()
    const navigate = useNavigate()
    const [isOpen, setIsOpen] = useState(true)

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900 dark:border-gray-100"></div>
            </div>
        )
    }

    return (
        <>
            <style >{`
                .sheet-container {
                    height: 20vh !important;
                    max-height: 20vh !important;
                }
                .sheet-content {
                    height: calc(20vh - 40px) !important;
                    overflow-y: auto !important;
                }
            `}</style>
            <motion.div
                className="relative h-screen w-full overflow-hidden"
                style={{ position: 'relative' }}
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{
                    duration: 0.6,
                    ease: [0.25, 0.46, 0.45, 0.94],
                    type: "spring",
                    stiffness: 100,
                    damping: 15
                }}
            >
                {/* Bouton retour avec animation */}
                <motion.button
                    onClick={() => navigate(-1)}
                    className="absolute top-4 left-4 bg-white dark:bg-gray-800 rounded-full p-2 shadow-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    style={{
                        zIndex: 9999,
                        position: 'absolute'
                    }}
                    aria-label="Retour"
                    initial={{ x: -50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.3, duration: 0.4 }}
                >
                    <ArrowLeft className="h-5 w-5" />
                </motion.button>

                {/* Search field en overlay avec animation */}
                <motion.div
                    className="absolute top-4 left-14 right-14"
                    style={{
                        zIndex: 9999,
                        position: 'absolute'
                    }}
                    initial={{ y: -50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2, duration: 0.4 }}
                >
                    <div className="relative">
                        <Input
                            type="text"
                            placeholder="Rechercher un bar, un événement..."
                            className="relative h-10 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm border-white/20"
                            endIcon={<Search className="h-4 w-4 absolute right-1 top-1/2 transform -translate-y-1/2 text-muted-foreground" />}
                        />
                    </div>
                </motion.div>

                {/* Carte avec animation Motion */}
                <motion.div
                    className="w-full h-full"
                    initial={{ scale: 0.3, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{
                        delay: 0.1,
                        duration: 0.8,
                        ease: [0.25, 0.46, 0.45, 0.94],
                        type: "spring",
                        stiffness: 80,
                        damping: 20
                    }}
                >
                    <MapComponent bars={bars} className="h-full w-full" />
                </motion.div>

                {/* Bottom Sheet avec la liste des bars */}
                <Sheet
                    isOpen={isOpen}
                    onClose={() => setIsOpen(false)}
                    snapPoints={[0.05, 0.5, 1]}
                    initialSnap={1}
                    detent="default"
                    disableDismiss
                >
                    <Sheet.Container>
                        <Sheet.Header />
                        <Sheet.Content>
                            <div className="space-y-2 p-4 pt-2 h-full overflow-y-auto">
                                {bars.map((bar: Bar) => (
                                    <motion.div
                                        key={bar.id}
                                        className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm border border-gray-200 dark:border-gray-700"
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        <div className="flex items-start justify-between mb-2">
                                            <h3 className="font-semibold text-lg">{bar.name}</h3>
                                            <Badge variant={bar.is_open ? "success" : "destructive"} className="text-xs">
                                                {bar.is_open ? "Ouvert" : "Fermé"}
                                            </Badge>
                                        </div>

                                        <div className="flex items-center gap-1 mb-2">
                                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                                            <span className="text-sm font-medium">{bar.rating}</span>
                                        </div>

                                        <div className="flex items-start gap-1 mb-2">
                                            <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                                            <span className="text-sm text-muted-foreground">{bar.address}</span>
                                        </div>

                                        <div className="flex items-start gap-1">
                                            <Beer className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                                            <span className="text-sm text-muted-foreground">{bar.specialties.join(", ")}</span>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </Sheet.Content>
                    </Sheet.Container>
                </Sheet>
            </motion.div>
        </>
    )
}