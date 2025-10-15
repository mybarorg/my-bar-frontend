import { motion } from "framer-motion"
import { Search as SearchIcon, MapPin, Star } from "lucide-react"
import { cn } from "@/lib/utils"
import { Bar } from "@/types/bar"
import { useNavigate } from "react-router-dom"

interface SearchResultsProps {
    searchQuery: string
    results: Bar[]
}

export function SearchResults({ searchQuery, results }: SearchResultsProps) {
    const navigate = useNavigate()

    if (!searchQuery) {
        return null
    }

    const handleBarClick = (barId: number) => {
        navigate(`/bar/${barId}`)
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-3"
        >
            <h3 className="text-lg font-semibold text-foreground mb-4">
                Résultats pour "{searchQuery}"
            </h3>

            {results.length > 0 ? (
                results.map((bar, index) => (
                    <motion.button
                        key={bar.id}
                        onClick={() => handleBarClick(bar.id)}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="floating-card w-full text-left hover:scale-[1.02] transition-transform duration-200"
                    >
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
                                <MapPin className="h-6 w-6 text-primary" />
                            </div>
                            <div className="flex-1">
                                <h4 className="font-semibold text-foreground">{bar.name}</h4>
                                <p className="text-sm text-muted-foreground">{bar.address}</p>
                                <div className="flex items-center gap-2 mt-1">
                                    <div className="flex">
                                        {[...Array(5)].map((_, i) => (
                                            <Star
                                                key={i}
                                                className={cn(
                                                    "h-3 w-3",
                                                    i < Math.floor(bar.rating)
                                                        ? "text-yellow-400 fill-current"
                                                        : "text-gray-300"
                                                )}
                                            />
                                        ))}
                                    </div>
                                    <span className="text-xs text-muted-foreground">
                                        {bar.rating}/5
                                    </span>
                                </div>
                            </div>
                        </div>
                    </motion.button>
                ))
            ) : (
                <div className="floating-card text-center py-8">
                    <SearchIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">
                        Aucun résultat trouvé pour "{searchQuery}"
                    </p>
                </div>
            )}
        </motion.div>
    )
}
