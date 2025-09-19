
import { Button } from "@/components/ui/button"
import { useNavigate } from "react-router-dom"
import { motion } from "framer-motion"

export default function OnBoarding() {
    const navigate = useNavigate()

    const handleLogin = () => {
        navigate("/login")
    }

    const handleGuest = () => {
        // Logique pour continuer comme invité
        navigate("/")
    }

    return (
        <div className="w-full min-h-screen flex flex-col items-center bg-gradient-to-b from-background to-muted/20 relative overflow-hidden">
            {/* Image de bière en haut à droite */}
            <motion.img
                src="/beer.png"
                alt="Bière décorative"
                className="absolute top-20 -left-8 w-32 h-32 object-contain transform rotate-25 z-0"
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{
                    duration: 0.4,
                    scale: { type: "spring", visualDuration: 0.4, bounce: 0.5, delay: 0.4 },
                }}
            />

            <motion.img
                src="/drink.png"
                alt="Bière décorative"
                className="absolute top-10 -right-8 w-28 h-28 object-contain transform -rotate-30 z-0"
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{
                    duration: 0.4,
                    scale: { type: "spring", visualDuration: 0.4, bounce: 0.5, delay: 0.8 },
                }}
            />

            {/* Espace en haut */}
            <div className="h-32"></div>

            {/* Titre */}
            <div className="flex flex-col items-center justify-center mb-8">
                <h1 className="text-6xl font-black text-center text-foreground z-10">
                    Bienvenue
                </h1>
                <h1 className="text-6xl font-black text-center mb-8 text-foreground z-10">
                    sur MyBar !
                </h1>
            </div>

            {/* Image */}
            <div className="w-full flex-1 flex items-center justify-center z-10">
                <motion.div
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                        duration: 0.4,
                        scale: { type: "spring", visualDuration: 0.4, bounce: 0.5 },
                    }}
                    style={{
                        position: "relative",
                        width: "100%",
                        height: "100%"
                    }}
                >
                    <img
                        src="/login_bar.png"
                        alt="Bière"
                        className="w-full h-auto object-contain"
                    />
                </motion.div>
            </div>

            {/* Boutons en bas */}
            <div className="w-full max-w-sm space-y-4 pb-25">
                <Button
                    onClick={handleLogin}
                    className="w-full h-15 bg-black text-white hover:bg-gray-800 text-lg font-medium"
                >
                    Se connecter
                </Button>

                <Button
                    onClick={handleGuest}
                    variant="outline"
                    className="w-full h-15 bg-white text-black border-2 border-gray-300 hover:bg-gray-50 text-lg font-medium"
                >
                    Continuer comme invité
                </Button>
            </div>
        </div>
    )
}
