
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"
import { Geolocation } from "@capacitor/geolocation"
import { Capacitor } from "@capacitor/core"
import { useState } from "react"

interface GeolocationStepProps {
    onNext: () => void
}

export function GeolocationStep({ onNext }: GeolocationStepProps) {
    const [isLoading, setIsLoading] = useState(false)
    const [status, setStatus] = useState<"initial" | "granted" | "denied">("initial")

    const requestPermissions = async () => {
        setIsLoading(true)
        if (Capacitor.isNativePlatform()) {
            try {
                const result = await Geolocation.requestPermissions()
                // 'location' is the permission alias for android/ios
                if (result.location === 'granted' || result.coarseLocation === 'granted') {
                    setStatus("granted")
                } else {
                    setStatus("denied")
                }
            } catch (error) {
                console.error("Error requesting geolocation", error)
                setStatus("denied")
            }
        } else {
            // Web fallback
            navigator.geolocation.getCurrentPosition(
                () => setStatus("granted"),
                () => setStatus("denied")
            )
        }
        setIsLoading(false)

        setTimeout(() => {
            onNext()
        }, 1000)
    }

    return (
        <div className="flex flex-col items-center justify-center p-6 text-center space-y-6">
            <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-40 h-40 bg-green-100 rounded-full flex items-center justify-center mb-4"
            >
                <span className="text-6xl">📍</span>
            </motion.div>

            <h2 className="text-2xl font-bold">Trouvez des bars proches !</h2>
            <p className="text-muted-foreground">
                Nous utilisons votre position pour vous suggérer les meilleurs endroits autour de vous.
            </p>

            <div className="w-full pt-4 space-y-3">
                <Button
                    onClick={requestPermissions}
                    className="w-full text-lg h-12"
                    disabled={isLoading || status === "granted"}
                >
                    {status === "granted" ? "Localisé !" : "Activer la géolocalisation"}
                </Button>

                <Button variant="ghost" onClick={onNext} className="w-full">
                    Plus tard
                </Button>
            </div>
        </div>
    )
}
