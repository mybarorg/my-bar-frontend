import { useState, useEffect } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import { useIsMobile } from "@/hooks/use-mobile"
import { Search } from "@/components/Search"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { ArrowLeft, MapPin, Clock, Loader2, Filter, X } from "lucide-react"
import { motion } from "motion/react"
import { Button } from "@/components/ui/button"
import { CompactBarCard } from "@/components/CompactBarCard"
import { BarCard } from "@/components/BarCard"
import { EventApiCard } from "@/components/events/EventApiCard"
import { apiService } from "@/services/api"
import type { BarResDto } from "@/api/models/BarResDto"
import type { EventResDto } from "@/api/models/EventResDto"
import type { MenuCategoryResDto } from "@/api/models/MenuCategoryResDto"
import type { MenuItemResDto } from "@/api/models/MenuItemResDto"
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
  const [availableCategories, setAvailableCategories] = useState<
    MenuCategoryResDto[]
  >([])
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [availableMenuItems, setAvailableMenuItems] = useState<
    MenuItemResDto[]
  >([])
  const [selectedMenuItems, setSelectedMenuItems] = useState<string[]>([])

  const [filterQuery, setFilterQuery] = useState("")
  const [debouncedFilterQuery, setDebouncedFilterQuery] = useState("")
  const [filterModalOpen, setFilterModalOpen] = useState(false)

  const activeFiltersCount =
    selectedCategories.length + selectedMenuItems.length
  const hasFilters = activeFiltersCount > 0
  const allSelectedFilters = [...selectedCategories, ...selectedMenuItems]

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

  // Load categories and menu items
  useEffect(() => {
    const fetchFilters = async () => {
      try {
        const [catRes, itemRes] = await Promise.all([
          apiService.menuCategories.menuCategoryControllerFindAllV1({
            limit: 15,
            page: 1,
            isMood: true,
            q: debouncedFilterQuery || undefined,
          }),
          apiService.menuItems.menuItemControllerFindAllV1({
            limit: 15,
            page: 1,
            q: debouncedFilterQuery || undefined,
          }),
        ])
        setAvailableCategories(catRes.data as MenuCategoryResDto[])
        setAvailableMenuItems(getOffsetPageItems<MenuItemResDto>(itemRes))
      } catch (error) {
        console.error("Failed to fetch filters:", error)
      }
    }
    fetchFilters()
  }, [debouncedFilterQuery])

  const toggleCategory = (id: string) => {
    setSelectedCategories(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    )
  }

  const toggleMenuItem = (id: string) => {
    setSelectedMenuItems(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    )
  }

  // Debounce filter query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedFilterQuery(filterQuery)
    }, 500)
    return () => clearTimeout(timer)
  }, [filterQuery])

  // Debounce main search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query)
    }, 500)
    return () => clearTimeout(timer)
  }, [query])

  // Fetch results when debounced query changes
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
          categories: hasFilters ? allSelectedFilters : undefined,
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
  }, [debouncedQuery, selectedCategories, selectedMenuItems])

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
      // MOBILE LAYOUT — unchanged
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
                className="shadow-none"
              />
            </div>
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant={hasFilters ? "default" : "outline"}
                  size="icon"
                  className="shrink-0 relative"
                >
                  <Filter className="h-5 w-5" />
                  {hasFilters && (
                    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground border-2 border-background">
                      {activeFiltersCount}
                    </span>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent
                side="bottom"
                className="h-[80vh] flex flex-col p-4 rounded-t-2xl"
              >
                <SheetHeader className="mb-4">
                  <SheetTitle>Filtres de recherche</SheetTitle>
                </SheetHeader>

                <div className="mb-4">
                  <Search
                    value={filterQuery}
                    onChange={setFilterQuery}
                    placeholder="Rechercher ambiance, boisson..."
                    className="shadow-sm border-gray-200"
                  />
                </div>

                <div className="flex-1 overflow-y-auto space-y-6 px-1 hide-scrollbar">
                  {/* Categories / Ambiance Section */}
                  {availableCategories.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="font-semibold text-sm text-foreground">
                        Ambiance et style
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {availableCategories.map(cat => (
                          <Button
                            key={cat.id}
                            variant={
                              selectedCategories.includes(cat.id)
                                ? "default"
                                : "outline"
                            }
                            size="sm"
                            className="rounded-full"
                            onClick={() => toggleCategory(cat.id)}
                          >
                            {cat.icon && (
                              <span className="mr-1">{cat.icon}</span>
                            )}
                            {cat.name}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Menu Items Section */}
                  {availableMenuItems.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="font-semibold text-sm text-foreground">
                        À la carte / Consommations
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {availableMenuItems.map(item => (
                          <Button
                            key={item.id}
                            variant={
                              selectedMenuItems.includes(item.id)
                                ? "default"
                                : "outline"
                            }
                            size="sm"
                            className="rounded-full relative p-2 px-4"
                            onClick={() => toggleMenuItem(item.id)}
                          >
                            {item.name}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>

          {/* Categories Horizontal Scroll */}
          {hasFilters && (
            <div className="px-4 pb-3 flex gap-2 overflow-x-auto hide-scrollbar">
              {selectedCategories.map(id => {
                const cat = availableCategories.find(c => c.id === id)
                if (!cat) return null
                return (
                  <Button
                    key={id}
                    variant="default"
                    size="sm"
                    className="rounded-full shrink-0 h-8 pr-2"
                    onClick={() => toggleCategory(id)}
                  >
                    {cat.icon && <span className="mr-1">{cat.icon}</span>}
                    {cat.name}
                    <X className="h-3 w-3 ml-1.5 opacity-70" />
                  </Button>
                )
              })}

              {selectedMenuItems.map(id => {
                const item = availableMenuItems.find(m => m.id === id)
                if (!item) return null
                return (
                  <Button
                    key={id}
                    variant="default"
                    size="sm"
                    className="rounded-full shrink-0 h-8 pr-2"
                    onClick={() => toggleMenuItem(id)}
                  >
                    {item.name}
                    <X className="h-3 w-3 ml-1.5 opacity-70" />
                  </Button>
                )
              })}
            </div>
          )}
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
    <div className="flex-1 min-h-0 overflow-y-auto">
      <div className="max-w-7xl mx-auto px-4 md:px-8 pt-8 pb-12 space-y-6">
        {/* Search bar + filter button */}
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <Search
              value={query}
              onChange={setQuery}
              placeholder="Rechercher événements, bars..."
              variant="default"
              className="max-w-full"
            />
          </div>
          <Button
            variant={hasFilters ? "default" : "outline"}
            size="sm"
            className="h-12 px-4 gap-2 shrink-0 rounded-xl relative"
            onClick={() => setFilterModalOpen(true)}
          >
            <Filter className="h-4 w-4" />
            <span className="hidden sm:inline">Filtres</span>
            {hasFilters && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground border-2 border-background">
                {activeFiltersCount}
              </span>
            )}
          </Button>
        </div>

        {/* Active filter chips */}
        {hasFilters && (
          <div className="flex gap-2 flex-wrap">
            {selectedCategories.map(id => {
              const cat = availableCategories.find(c => c.id === id)
              if (!cat) return null
              return (
                <Button
                  key={id}
                  variant="default"
                  size="sm"
                  className="rounded-full shrink-0 h-8 pr-2"
                  onClick={() => toggleCategory(id)}
                >
                  {cat.icon && <span className="mr-1">{cat.icon}</span>}
                  {cat.name}
                  <X className="h-3 w-3 ml-1.5 opacity-70" />
                </Button>
              )
            })}
            {selectedMenuItems.map(id => {
              const item = availableMenuItems.find(m => m.id === id)
              if (!item) return null
              return (
                <Button
                  key={id}
                  variant="default"
                  size="sm"
                  className="rounded-full shrink-0 h-8 pr-2"
                  onClick={() => toggleMenuItem(id)}
                >
                  {item.name}
                  <X className="h-3 w-3 ml-1.5 opacity-70" />
                </Button>
              )
            })}
          </div>
        )}

        {/* Content */}
        {!debouncedQuery.trim() && !hasFilters ? (
          <div className="space-y-6 py-8">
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

      {/* Filter Modal */}
      {filterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setFilterModalOpen(false)}
          />
          <div className="relative bg-background rounded-xl shadow-xl border w-full max-w-md mx-4 p-6 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Filtres de recherche</h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setFilterModalOpen(false)}
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            <div className="mb-4">
              <Search
                value={filterQuery}
                onChange={setFilterQuery}
                placeholder="Rechercher ambiance, boisson..."
                className="shadow-sm"
              />
            </div>

            <div className="space-y-6">
              {availableCategories.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-semibold text-sm text-foreground">
                    Ambiance et style
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {availableCategories.map(cat => (
                      <Button
                        key={cat.id}
                        variant={
                          selectedCategories.includes(cat.id)
                            ? "default"
                            : "outline"
                        }
                        size="sm"
                        className="rounded-full"
                        onClick={() => toggleCategory(cat.id)}
                      >
                        {cat.icon && <span className="mr-1">{cat.icon}</span>}
                        {cat.name}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {availableMenuItems.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-semibold text-sm text-foreground">
                    À la carte / Consommations
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {availableMenuItems.map(item => (
                      <Button
                        key={item.id}
                        variant={
                          selectedMenuItems.includes(item.id)
                            ? "default"
                            : "outline"
                        }
                        size="sm"
                        className="rounded-full"
                        onClick={() => toggleMenuItem(item.id)}
                      >
                        {item.name}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
