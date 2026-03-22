import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Search } from "@/components/Search"
import { ArrowLeft, MapPin, Clock, Loader2 } from "lucide-react"
import { motion } from "motion/react"
import { Button } from "@/components/ui/button"
import { CompactBarCard } from "@/components/CompactBarCard"
import { EventApiCard } from "@/components/events/EventApiCard"
import { apiService } from "@/services/api"
import type { BarResDto } from "@/api/models/BarResDto"
import type { EventResDto } from "@/api/models/EventResDto"

export default function SearchPage() {
  const navigate = useNavigate()
  const [query, setQuery] = useState("")
  const [debouncedQuery, setDebouncedQuery] = useState("")
  const [bars, setBars] = useState<BarResDto[]>([])
  const [events, setEvents] = useState<EventResDto[]>([])
  const [loading, setLoading] = useState(false)

  // Focus input on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      const input = document.querySelector(
        'input[type="text"]'
      ) as HTMLInputElement
      if (input) input.focus()
    }, 300)
    return () => clearTimeout(timer)
  }, [])

  // Debounce query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query)
    }, 500)
    return () => clearTimeout(timer)
  }, [query])

  // Fetch results when debounced query changes
  useEffect(() => {
    const fetchResults = async () => {
      if (!debouncedQuery.trim()) {
        setBars([])
        setEvents([])
        return
      }

      setLoading(true)
      try {
        const [barsRes, eventsRes] = await Promise.all([
          apiService.bars.barControllerFindAllBarsV1({
            search: debouncedQuery,
            isNearToMe: false,
            recommended: false,
            limit: 10,
          }),
          apiService.events.eventControllerFindManyV1({
            search: debouncedQuery,
            isNearToMe: false,
            isSoon: false,
            limit: 10,
          }),
        ])

        const barsPaginated = barsRes as unknown as { data: BarResDto[] }
        setBars(barsPaginated.data ?? [])

        const eventsPaginated = eventsRes as unknown as { data: EventResDto[] }
        setEvents(eventsPaginated.data ?? [])
      } catch (error) {
        console.error("Failed to search:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchResults()
  }, [debouncedQuery])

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
              placeholder="Rechercher événements, bars..."
              className="shadow-none"
            />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 safe-area-pb">
        {!debouncedQuery.trim() ? (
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
                onClick={() => navigate("/map")}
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
                {["Le Baobar", "Happy Hour", "Jazz", "Soirée DJ"].map(
                  (term, i) => (
                    <Button
                      key={i}
                      variant="secondary"
                      size="sm"
                      className="rounded-full"
                      onClick={() => setQuery(term)}
                    >
                      {term}
                    </Button>
                  )
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6 pb-6">
            {loading ? (
              <div className="flex justify-center p-8">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : bars.length === 0 && events.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                Aucun résultat trouvé pour "{debouncedQuery}"
              </div>
            ) : (
              <div className="space-y-6">
                {events.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-sm font-medium text-muted-foreground">
                      Événements ({events.length})
                    </h3>
                    <div className="flex gap-3 overflow-x-auto pb-4 snap-x hide-scrollbar">
                      {events.map(event => (
                        <EventApiCard key={event.id} event={event} />
                      ))}
                    </div>
                  </div>
                )}

                {bars.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-sm font-medium text-muted-foreground">
                      Bars ({bars.length})
                    </h3>
                    <div className="grid gap-3">
                      {bars.map(bar => (
                        <CompactBarCard key={bar.id} bar={bar} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  )
}
