
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"
import { PushNotifications } from "@capacitor/push-notifications"
import { Capacitor } from "@capacitor/core"
import { useState } from "react"

interface NotificationStepProps {
    onNext: () => void
}

export function NotificationStep({ onNext }: NotificationStepProps) {
    const [isLoading, setIsLoading] = useState(false)
    const [status, setStatus] = useState<"initial" | "granted" | "denied">("initial")

    const requestPermissions = async () => {
        setIsLoading(true)
        if (Capacitor.isNativePlatform()) {
            try {
                const result = await PushNotifications.requestPermissions()
                if (result.receive === 'granted') {
                    setStatus("granted")
                    await PushNotifications.register()
                } else {
                    setStatus("denied")
                }
            } catch (error) {
                console.error("Error requesting notifications", error)
                setStatus("denied")
            }
        } else {
            // Web Mock
            console.log("Web: Notifications requested")
            setStatus("granted")
        }
        setIsLoading(false)

        // Auto advance after short delay if granted
        setTimeout(() => {
            onNext()
        }, 1000)
    }

    return (
        <div className="flex flex-col items-center justify-center p-6 text-center space-y-6">
            <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-40 h-40 bg-blue-100 rounded-full flex items-center justify-center mb-4"
            >
                {/* Icon Placeholder */}
                <span className="text-6xl">🔔</span>
            </motion.div>

            <h2 className="text-2xl font-bold">Restez informé !</h2>
            <p className="text-muted-foreground">
                Activez les notifications pour ne rien rater des événements et promotions de vos bars favoris.
            </p>

            <div className="w-full pt-4 space-y-3">
                <Button
                    onClick={requestPermissions}
                    className="w-full text-lg h-12"
                    disabled={isLoading || status === "granted"}
                >
                    {status === "granted" ? "Activé !" : "Activer les notifications"}
                </Button>

                <Button variant="ghost" onClick={onNext} className="w-full">
                    Plus tard
                </Button>
            </div>
        </div>
    )
}
