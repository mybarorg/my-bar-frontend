import { motion } from "framer-motion"
import { Bar } from "@/types/bar"
import { useNavigate } from "react-router-dom"

interface SearchSuggestionsProps {
    onSuggestionClick: (suggestion: string) => void
    recentBars: Bar[]
}

const popularSuggestions = [
    "Bar à cocktails",
    "Happy hour",
    "Terrasse",
    "Musique live"
]

export function SearchSuggestions({ onSuggestionClick, recentBars }: SearchSuggestionsProps) {
    const navigate = useNavigate()

    const handleBarClick = (barId: number) => {
        navigate(`/bar/${barId}`)
    }
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
        >
            {/* Suggestions populaires */}
            <div>
                <h3 className="text-lg font-semibold text-foreground mb-4">
                    Recherches populaires
                </h3>
                <div className="flex flex-wrap gap-2">
                    {popularSuggestions.map((suggestion) => (
                        <button
                            key={suggestion}
                            onClick={() => onSuggestionClick(suggestion)}
                            className="floating-suggestion-button"
                        >
                            {suggestion}
                        </button>
                    ))}
                </div>
            </div>

            {/* Bars récents */}
            <div>
                <h3 className="text-lg font-semibold text-foreground mb-4">
                    Bars récents
                </h3>
                <div className="space-y-3">
                    {recentBars.slice(0, 3).map((bar, index) => (
                        <motion.button
                            key={bar.id}
                            onClick={() => handleBarClick(bar.id)}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="floating-card w-full text-left hover:scale-[1.02] transition-transform duration-200"
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800">
                                    <img
                                        src={bar.image}
                                        alt={bar.name}
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                            // Fallback vers l'icône MapPin si l'image ne charge pas
                                            const target = e.target as HTMLImageElement;
                                            target.style.display = 'none';
                                            const parent = target.parentElement;
                                            if (parent) {
                                                parent.innerHTML = '<div class="w-full h-full bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center"><svg class="h-5 w-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg></div>';
                                            }
                                        }}
                                    />
                                </div>
                                <div className="flex-1">
                                    <h4 className="font-medium text-foreground">{bar.name}</h4>
                                    <p className="text-sm text-muted-foreground">{bar.address}</p>
                                </div>
                            </div>
                        </motion.button>
                    ))}
                </div>
            </div>
        </motion.div>
    )
}
