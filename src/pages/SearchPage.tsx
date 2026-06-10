import { useState, useEffect } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import { useIsMobile } from "@/hooks/use-mobile"
import { Search } from "@/components/Search"
import { FilterPopup } from "@/components/home/FilterPopup"
import {
  ArrowLeft,
  MapPin,
  Clock,
  Loader2,
  SlidersHorizontal,
} from "lucide-react"
import { motion } from "motion/react"
import { Button } from "@/components/ui/button"
import { CompactBarCard } from "@/components/CompactBarCard"
import { BarCard } from "@/components/BarCard"
import { EventApiCard } from "@/components/events/EventApiCard"
import { apiService } from "@/services/api"
import type { BarResDto } from "@/api/models/BarResDto"
import type { EventResDto } from "@/api/models/EventResDto"
import { Preferences } from "@capacitor/preferences"
import { getOffsetPageItems } from "@/lib/pagination"

export default function SearchPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const isMobile = useIsMobile()
  const initialQuery = location.state?.query || ""
  const [query, setQuery] = useState(initialQuery)
  const [debouncedQuery, setDebouncedQuery] = useState("")
  const [bars, setBars] = useState<BarResDto[]>([])
  const [events, setEvents] = useState<EventResDto[]>([])
  const [loading, setLoading] = useState(false)
  const [recentSearches, setRecentSearches] = useState<string[]>([])
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([])
  const [selectedRating, setSelectedRating] = useState<number | null>(null)

  const activeFiltersCount =
    selectedCategoryIds.length + (selectedRating !== null ? 1 : 0)
  const hasFilters = activeFiltersCount > 0

  // Load recent searches on mount
  useEffect(() => {
    const loadSearches = async () => {
      const { value } = await Preferences.get({ key: "recent_searches" })
      if (value) {
        setRecentSearches(JSON.parse(value))
      }
    }
    loadSearches()
  }, [])

  const saveRecentSearch = async (term: string) => {
    if (!term.trim()) return
    const { value } = await Preferences.get({ key: "recent_searches" })
    const searches = value ? JSON.parse(value) : []
    const newSearches = [
      term,
      ...searches.filter((s: string) => s !== term),
    ].slice(0, 5)
    await Preferences.set({
      key: "recent_searches",
      value: JSON.stringify(newSearches),
    })
    setRecentSearches(newSearches)
  }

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

  // Debounce main search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query)
    }, 500)
    return () => clearTimeout(timer)
  }, [query])

  // Fetch results when debounced query or filters change
  useEffect(() => {
    const fetchResults = async () => {
      if (!debouncedQuery.trim() && !hasFilters) {
        setBars([])
        setEvents([])
        return
      }

      setLoading(true)
      try {
        const barsPromise = apiService.bars.barControllerFindAllBarsV1({
          search: debouncedQuery || undefined,
          isNearToMe: false,
          recommended: false,
          limit: 10,
          categories:
            selectedCategoryIds.length > 0 ? selectedCategoryIds : undefined,
        })

        const eventsPromise = hasFilters
          ? Promise.resolve({ data: [] })
          : apiService.events.eventControllerFindManyV1({
              search: debouncedQuery || undefined,
              isNearToMe: false,
              isSoon: false,
              limit: 10,
            })

        const [barsRes, eventsRes] = await Promise.all([
          barsPromise,
          eventsPromise,
        ])

        setBars(getOffsetPageItems<BarResDto>(barsRes))
        setEvents(getOffsetPageItems<EventResDto>(eventsRes))
      } catch (error) {
        console.error("Failed to search:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchResults()
  }, [debouncedQuery, selectedCategoryIds, selectedRating])

  const filter = (
    <FilterPopup
      selectedCategoryIds={selectedCategoryIds}
      selectedRating={selectedRating}
      onApply={(ids, rating) => {
        setSelectedCategoryIds(ids)
        setSelectedRating(rating)
      }}
      trigger={
        <Button
          variant="outline"
          size="sm"
          className="h-12 px-4 gap-2 shrink-0 rounded-xl"
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span className="hidden sm:inline">Filtres</span>
          {activeFiltersCount > 0 && (
            <span className="ml-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-semibold text-primary-foreground">
              {activeFiltersCount}
            </span>
          )}
        </Button>
      }
    />
  )

  const nearbyButton = (
    <Button
      variant="ghost"
      className="w-full justify-start gap-3 text-sm font-medium h-auto py-2 px-2 hover:bg-secondary/50"
      onClick={() => navigate("/map")}
    >
      <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-full text-blue-600 dark:text-blue-400">
        <MapPin className="h-5 w-5" />
      </div>
      Rechercher à proximité
    </Button>
  )

  const renderSearchResults = () => {
    if (loading) {
      return (
        <div className="flex justify-center p-8">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      )
    }

    if (bars.length === 0 && events.length === 0) {
      return (
        <div className="text-center py-10 text-muted-foreground">
          Aucun résultat trouvé{" "}
          {debouncedQuery ? `pour "${debouncedQuery}"` : "pour ces critères"}
        </div>
      )
    }

    return (
      <div className="space-y-6">
        {events.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-muted-foreground">
              Événements ({events.length})
            </h3>
            <div className="flex gap-3 overflow-x-auto pb-4 snap-x hide-scrollbar">
              {events.map(event => (
                <div
                  key={event.id}
                  className="min-w-[260px] w-[260px] snap-center"
                >
                  <EventApiCard
                    key={event.id}
                    event={event}
                    onClick={() => {
                      if (event.title) {
                        saveRecentSearch(event.title.trim())
                      }
                      navigate(`/events/${event.id}`)
                    }}
                  />
                </div>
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
                <CompactBarCard
                  key={bar.id}
                  bar={bar}
                  onClick={() => {
                    if (bar.name) {
                      saveRecentSearch(bar.name.trim())
                    }
                    navigate(`/bar/${bar.id}`)
                  }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    )
  }

  const renderDesktopResults = () => {
    if (loading) {
      return (
        <div className="flex justify-center p-8">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      )
    }

    if (bars.length === 0 && events.length === 0) {
      return (
        <div className="text-center py-10 text-muted-foreground">
          Aucun résultat trouvé{" "}
          {debouncedQuery ? `pour "${debouncedQuery}"` : "pour ces critères"}
        </div>
      )
    }

    return (
      <div className="space-y-8">
        {events.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">
              Événements ({events.length})
            </h3>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-4">
              {events.map(event => (
                <EventApiCard
                  key={event.id}
                  event={event}
                  onClick={() => {
                    if (event.title) {
                      saveRecentSearch(event.title.trim())
                    }
                    navigate(`/events/${event.id}`)
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {bars.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Bars ({bars.length})</h3>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
              {bars.map(bar => (
                <BarCard
                  key={bar.id}
                  bar={bar}
                  onClick={() => {
                    if (bar.name) {
                      saveRecentSearch(bar.name.trim())
                    }
                    navigate(`/bar/${bar.id}`)
                  }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    )
  }

  if (isMobile) {
    return (
      <motion.div
        className="h-screen bg-background flex flex-col"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        transition={{ duration: 0.3 }}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-background border-b border-border/50">
          <div className="flex items-center gap-2 p-4 pb-2">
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
                className="shadow-none h-12 [&_input]:h-full"
              />
            </div>
            {filter}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 pb-28">
          {!debouncedQuery.trim() && !hasFilters ? (
            <div className="space-y-6">
              {/* Search Nearby */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                {nearbyButton}
              </motion.div>

              {/* Recent Searches */}
              <div className="space-y-3">
                <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Recherches récentes
                </h3>
                <div className="flex flex-wrap gap-2">
                  {recentSearches.length > 0 ? (
                    recentSearches.map(term => (
                      <Button
                        key={term}
                        variant="secondary"
                        size="sm"
                        className="rounded-full"
                        onClick={() => setQuery(term)}
                      >
                        {term}
                      </Button>
                    ))
                  ) : (
                    <span className="text-sm text-muted-foreground">
                      Aucune recherche récente
                    </span>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6 pb-6">{renderSearchResults()}</div>
          )}
        </div>
      </motion.div>
    )
  }

  // DESKTOP LAYOUT
  return (
    <div className="flex-1">
      <div className="max-w-7xl mx-auto px-4 md:px-8 pt-8 pb-12 space-y-6">
        {/* Search bar + filter button */}
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <Search
              value={query}
              onChange={setQuery}
              placeholder="Rechercher événements, bars..."
              variant="default"
              className="max-w-[600px] mx-0"
            />
          </div>
          {filter}
        </div>

        {/* Content */}
        {!debouncedQuery.trim() && !hasFilters ? (
          <div className="space-y-6 -mt-2">
            {nearbyButton}

            <div className="space-y-3">
              <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Recherches récentes
              </h3>
              <div className="flex flex-wrap gap-2">
                {recentSearches.length > 0 ? (
                  recentSearches.map(term => (
                    <Button
                      key={term}
                      variant="secondary"
                      size="sm"
                      className="rounded-full"
                      onClick={() => setQuery(term)}
                    >
                      {term}
                    </Button>
                  ))
                ) : (
                  <span className="text-sm text-muted-foreground">
                    Aucune recherche récente
                  </span>
                )}
              </div>
            </div>
          </div>
        ) : (
          renderDesktopResults()
        )}
      </div>
    </div>
  )
}
