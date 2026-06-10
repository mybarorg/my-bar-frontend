import { useEffect, useMemo, useRef, useState } from "react"
import { Calendar, MapPin, Loader2, ArrowLeft } from "lucide-react"
import { Search } from "@/components/Search"
import { useNavigate, useSearchParams } from "react-router-dom"
import { EventsHorizontalList } from "@/components/home/EventsHorizontalList"
import { MyEventsHorizontalList } from "@/components/home/MyEventsHorizontalList"
import { EventApiCard } from "@/components/events/EventApiCard"
import { apiService } from "@/services/api"
import { useGeolocation } from "@/hooks/useGeolocation"
import { useIsMobile } from "@/hooks/use-mobile"
import type { EventResDto } from "@/api/models/EventResDto"
import { getOffsetPageItems } from "@/lib/pagination"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

type EventScope = "soon" | "near" | "all"

export default function EventsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("")
  const [events, setEvents] = useState<EventResDto[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const loadMoreRef = useRef<HTMLDivElement | null>(null)
  const [searchParams] = useSearchParams()
  const { getCurrentPosition } = useGeolocation()
  const navigate = useNavigate()
  const isMobile = useIsMobile()

  const scopeParam = searchParams.get("scope")
  const scope: EventScope | null =
    scopeParam === "soon" || scopeParam === "near" || scopeParam === "all"
      ? scopeParam
      : null

  const isSearchMode = debouncedSearchQuery.trim().length > 0
  const isListMode = isSearchMode || scope !== null

  const listTitle = useMemo(() => {
    if (isSearchMode) return "Résultats de recherche"
    if (scope === "soon") return "Tous les événements à venir"
    if (scope === "near") return "Tous les événements à proximité"
    return "Tous les événements"
  }, [isSearchMode, scope])

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery)
    }, 500)

    return () => clearTimeout(timer)
  }, [searchQuery])

  const fetchEvents = async (pageNum: number, isLoadMore: boolean) => {
    if (isLoadMore) setLoadingMore(true)
    else setIsLoading(true)
    setError(null)

    try {
      let userPositionLat: number | undefined
      let userPositionLong: number | undefined

      const isNearToMe = scope === "near"
      const isSoon = scope === "soon"

      if (isNearToMe) {
        const position = await getCurrentPosition()
        if (!position) {
          setEvents([])
          setHasMore(false)
          setError(
            "La géolocalisation est nécessaire pour afficher les événements proches."
          )
          return
        }
        userPositionLat = position.latitude
        userPositionLong = position.longitude
      }

      const response = await apiService.events.eventControllerFindManyV1({
        isNearToMe,
        isSoon,
        page: pageNum,
        limit: 10,
        userPositionLat,
        userPositionLong,
        search: debouncedSearchQuery.trim() || undefined,
      })

      const newEvents = getOffsetPageItems<EventResDto>(response)
      setEvents(prev => (isLoadMore ? [...prev, ...newEvents] : newEvents))

      const pages = response.pagination?.totalPages ?? 1
      setHasMore(pageNum < pages)
    } catch (fetchError) {
      console.error("Erreur lors du chargement des événements:", fetchError)
      setError("Impossible de charger les événements pour le moment.")
    } finally {
      if (isLoadMore) setLoadingMore(false)
      else setIsLoading(false)
    }
  }

  // Reset and load the first page whenever the query (scope/search) changes.
  useEffect(() => {
    if (!isListMode) return
    setPage(1)
    fetchEvents(1, false)
  }, [isListMode, scope, debouncedSearchQuery, getCurrentPosition])

  // Infinite scroll: load the next page when the sentinel scrolls into view.
  useEffect(() => {
    const node = loadMoreRef.current
    if (!node || !hasMore || isLoading) return

    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && !loadingMore) {
          const nextPage = page + 1
          setPage(nextPage)
          fetchEvents(nextPage, true)
        }
      },
      { rootMargin: "200px" }
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [hasMore, isLoading, loadingMore, page, scope, debouncedSearchQuery])

  const showListResults = isListMode

  if (isMobile) {
    return (
      // MOBILE LAYOUT — unchanged
      <div className="min-h-screen bg-background px-4 md:px-8 pb-24">
        {/* Header */}
        <div className="sticky top-0 z-20 bg-background/80 backdrop-blur-md border-b -mx-4 p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => navigate(-1)}
                aria-label="Retour"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <h1 className="text-2xl font-bold">Événements</h1>
            </div>
          </div>

          <Search
            placeholder="Rechercher un événement..."
            className="shadow-sm"
            value={searchQuery}
            onChange={setSearchQuery}
          />
        </div>

        <div className="py-5 space-y-8">
          {showListResults ? (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">{listTitle}</h2>

              {isLoading && (
                <div className="flex items-center justify-center py-8 text-muted-foreground">
                  <Loader2 className="h-5 w-5 animate-spin mr-2" />
                  Chargement des événements...
                </div>
              )}

              {!isLoading && error && (
                <p className="text-sm text-destructive">{error}</p>
              )}

              {!isLoading && !error && events.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  Aucun événement trouvé
                  {debouncedSearchQuery.trim()
                    ? ` pour "${debouncedSearchQuery.trim()}"`
                    : "."}
                </p>
              )}

              {!isLoading && !error && events.length > 0 && (
                <>
                  <div className="space-y-3">
                    {events.map(event => (
                      <Card
                        key={event.id}
                        className="cursor-pointer hover:shadow-md transition-shadow"
                        onClick={() => navigate(`/events/${event.id}`)}
                      >
                        <CardContent className="p-4 space-y-2">
                          <p className="font-semibold">{event.title}</p>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <MapPin className="h-4 w-4" />
                            <span>{event.bar.name}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Calendar className="h-4 w-4" />
                            <span>
                              {new Date(event.startDate).toLocaleDateString(
                                "fr-FR",
                                {
                                  day: "numeric",
                                  month: "short",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                }
                              )}
                            </span>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  <div ref={loadMoreRef} className="h-px" />

                  {loadingMore && (
                    <div className="flex items-center justify-center py-4 text-muted-foreground">
                      <Loader2 className="h-5 w-5 animate-spin mr-2" />
                      Chargement...
                    </div>
                  )}
                </>
              )}
            </div>
          ) : (
            <>
              {/* Mes billets */}
              <MyEventsHorizontalList limit={4} variant="grid" />

              {/* Prochainement */}
              <EventsHorizontalList
                title="Prochainement"
                isSoon={true}
                isNearToMe={false}
                onViewAll={() => navigate("/events?scope=soon")}
              />

              {/* Proche de vous */}
              <EventsHorizontalList
                title="Proche de vous"
                isSoon={false}
                isNearToMe={true}
                onViewAll={() => navigate("/events?scope=near")}
              />

              {/* Tous les événements */}
              <EventsHorizontalList
                title="Tous les événements"
                isSoon={false}
                isNearToMe={false}
                onViewAll={() => navigate("/events?scope=all")}
              />
            </>
          )}
        </div>
      </div>
    )
  }

  // DESKTOP LAYOUT
  return (
    <div className="flex-1">
      <div className="max-w-7xl mx-auto px-4 md:px-8 pt-8 pb-12 space-y-8">
        {/* Header */}
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold shrink-0">Événements</h1>
          <div className="ml-auto w-full max-w-md">
            <Search
              variant="default"
              placeholder="Rechercher un événement..."
              value={searchQuery}
              onChange={setSearchQuery}
            />
          </div>
        </div>

        {showListResults ? (
          <div className="space-y-6">
            <h2 className="text-xl font-bold">{listTitle}</h2>

            {isLoading && (
              <div className="flex items-center justify-center py-8 text-muted-foreground">
                <Loader2 className="h-5 w-5 animate-spin mr-2" />
                Chargement des événements...
              </div>
            )}

            {!isLoading && error && (
              <p className="text-sm text-destructive">{error}</p>
            )}

            {!isLoading && !error && events.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Aucun événement trouvé
                {debouncedSearchQuery.trim()
                  ? ` pour "${debouncedSearchQuery.trim()}"`
                  : "."}
              </p>
            )}

            {!isLoading && !error && events.length > 0 && (
              <>
                <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-4">
                  {events.map(event => (
                    <EventApiCard key={event.id} event={event} />
                  ))}
                </div>

                <div ref={loadMoreRef} className="h-px" />

                {loadingMore && (
                  <div className="flex items-center justify-center py-4 text-muted-foreground">
                    <Loader2 className="h-5 w-5 animate-spin mr-2" />
                    Chargement...
                  </div>
                )}
              </>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            {/* Mes billets */}
            <MyEventsHorizontalList limit={4} variant="grid" />

            {/* Prochainement */}
            <EventsHorizontalList
              title="Prochainement"
              isSoon={true}
              isNearToMe={false}
              variant="grid"
              onViewAll={() => navigate("/events?scope=soon")}
            />

            {/* Proche de vous */}
            <EventsHorizontalList
              title="Proche de vous"
              isSoon={false}
              isNearToMe={true}
              variant="grid"
              onViewAll={() => navigate("/events?scope=near")}
            />

            {/* Tous les événements */}
            <EventsHorizontalList
              title="Tous les événements"
              isSoon={false}
              isNearToMe={false}
              variant="grid"
              onViewAll={() => navigate("/events?scope=all")}
            />
          </div>
        )}
      </div>
    </div>
  )
}
