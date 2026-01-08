
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"
import { useState } from "react"
import { Check } from "lucide-react"

interface BarStyleStepProps {
    onNext: () => void
}

const STYLES = [
    { id: "pub", label: "Pub", icon: "🇮🇪" },
    { id: "cocktail", label: "Bar à Cocktails", icon: "🍸" },
    { id: "rooftop", label: "Rooftop", icon: "🏙️" },
    { id: "dive", label: "Dive Bar", icon: "🎱" },
    { id: "wine", label: "Bar à Vins", icon: "🍇" },
    { id: "club", label: "Club / Dansant", icon: "💃" },
    { id: "sports", label: "Sports Bar", icon: "⚽" },
    { id: "terrasse", label: "Terrasse", icon: "☀️" },
]

export function BarStyleStep({ onNext }: BarStyleStepProps) {
    const [selected, setSelected] = useState<string[]>([])

    const toggle = (id: string) => {
        setSelected(prev =>
            prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
        )
    }

    const handleSubmit = () => {
        console.log("Selected Styles:", selected)
        onNext()
    }

    return (
        <div className="flex flex-col h-full p-6">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center mb-6"
            >
                <h2 className="text-2xl font-bold mb-2">Votre ambiance ?</h2>
                <p className="text-muted-foreground">
                    Quel type d'établissement recherchez-vous généralement ?
                </p>
            </motion.div>

            <div className="grid grid-cols-2 gap-4 flex-1 overflow-y-auto pb-4">
                {STYLES.map((style) => (
                    <motion.button
                        key={style.id}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => toggle(style.id)}
                        className={`relative p-4 rounded-xl border-2 flex flex-col items-center justify-center space-y-2 transition-colors
                            ${selected.includes(style.id)
                                ? "border-primary bg-primary/5"
                                : "border-muted bg-card hover:border-gray-300"
                            }`}
                    >
                        <span className="text-4xl">{style.icon}</span>
                        <span className="font-medium">{style.label}</span>
                        {selected.includes(style.id) && (
                            <div className="absolute top-2 right-2 bg-primary text-primary-foreground rounded-full p-0.5">
                                <Check size={12} />
                            </div>
                        )}
                    </motion.button>
                ))}
            </div>

            <div className="pt-4 mt-auto">
                <Button onClick={handleSubmit} className="w-full h-12 text-lg">
                    Terminer ({selected.length})
                </Button>
                <Button variant="ghost" onClick={onNext} className="w-full mt-2">
                    Passer
                </Button>
            </div>
        </div>
    )
}
