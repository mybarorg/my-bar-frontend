import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Search } from "@/components/Search"
import { ArrowLeft, MapPin, Clock, TrendingUp } from "lucide-react"
import { motion } from "motion/react"
import { Button } from "@/components/ui/button"
import bars from "@/mocks/bars_mocks"
import { BarCard } from "@/components/BarCard"

export default function SearchPage() {
    const navigate = useNavigate()
    const [query, setQuery] = useState("")

    // Focus input on mount
    useEffect(() => {
        // Small timeout to allow animation to start
        const timer = setTimeout(() => {
            const input = document.querySelector('input[type="text"]') as HTMLInputElement
            if (input) input.focus()
        }, 300)
        return () => clearTimeout(timer)
    }, [])

    const filteredBars = query.length > 0
        ? bars.filter(bar =>
            bar.name.toLowerCase().includes(query.toLowerCase()) ||
            bar.address.toLowerCase().includes(query.toLowerCase()) ||
            bar.specialties.some(s => s.toLowerCase().includes(query.toLowerCase()))
        )
        : []

    return (
        <motion.div
            className="min-h-screen bg-background flex flex-col"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.3 }}
        >
            {/* Header */}
            <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-border/50">
                <div className="flex items-center gap-2 p-4">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => navigate(-1)}
                        className="shrink-0"
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <div className="flex-1">
                        <Search
                            value={query}
                            onChange={setQuery}
                            placeholder="Rechercher..."
                            className="shadow-none"
                        />
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4">
                {query.length === 0 ? (
                    <div className="space-y-6">
                        {/* Search Nearby */}
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                        >
                            <Button
                                variant="outline"
                                className="w-full h-14 justify-start gap-3 text-lg font-medium shadow-sm hover:bg-secondary/50"
                                onClick={() => navigate('/map')}
                            >
                                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-full text-blue-600 dark:text-blue-400">
                                    <MapPin className="h-5 w-5" />
                                </div>
                                Rechercher à proximité
                            </Button>
                        </motion.div>

                        {/* Recent Searches (Mock) */}
                        <div className="space-y-3">
                            <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <Clock className="h-4 w-4" />
                                Recherches récentes
                            </h3>
                            <div className="flex flex-wrap gap-2">
                                {["Le Baobar", "Happy Hour", "Jazz"].map((term, i) => (
                                    <Button
                                        key={i}
                                        variant="secondary"
                                        size="sm"
                                        className="rounded-full"
                                        onClick={() => setQuery(term)}
                                    >
                                        {term}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        {/* Trending */}
                        <div className="space-y-3">
                            <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <TrendingUp className="h-4 w-4" />
                                Tendances
                            </h3>
                            <div className="space-y-2">
                                {bars.slice(0, 2).map(bar => (
                                    <div
                                        key={bar.id}
                                        className="flex items-center gap-3 p-2 hover:bg-secondary/50 rounded-lg cursor-pointer transition-colors"
                                        onClick={() => navigate(`/bar/${bar.id}`)}
                                    >
                                        <img src={bar.image} alt={bar.name} className="h-12 w-12 rounded-lg object-cover" />
                                        <div>
                                            <p className="font-medium">{bar.name}</p>
                                            <p className="text-xs text-muted-foreground">{bar.specialties.join(", ")}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <h3 className="text-sm font-medium text-muted-foreground">
                            {filteredBars.length} résultat{filteredBars.length > 1 ? 's' : ''}
                        </h3>
                        <div className="grid gap-4">
                            {filteredBars.map(bar => (
                                <BarCard key={bar.id} bar={bar} />
                            ))}
                            {filteredBars.length === 0 && (
                                <div className="text-center py-10 text-muted-foreground">
                                    Aucun résultat trouvé pour "{query}"
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </motion.div>
    )
}
