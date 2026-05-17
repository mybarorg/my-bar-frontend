import { useEffect, useState } from "react"
import type { EventResDto } from "@/api/models/EventResDto"
import { HorizontalList } from "./HorizontalList"
import { EventApiCard } from "@/components/events/EventApiCard"
import { apiService } from "@/services/api"
import { useGeolocation } from "@/hooks/useGeolocation"

interface EventsHorizontalListProps {
  title: string
  isNearToMe: boolean
  isSoon: boolean
  onViewAll?: () => void
  search?: string
  /** Données fournies par le parent — désactive le fetch interne */
  events?: EventResDto[]
  loading?: boolean
}

export function EventsHorizontalList({
  title,
  isNearToMe,
  isSoon,
  onViewAll,
  search,
  events: eventsFromParent,
  loading: loadingFromParent,
}: EventsHorizontalListProps) {
  const { getCurrentPosition } = useGeolocation()
  const controlled = eventsFromParent !== undefined

  const [events, setEvents] = useState<EventResDto[]>([])
  const [loading, setLoading] = useState(!controlled)
  const [locationDenied, setLocationDenied] = useState(false)

  useEffect(() => {
    if (controlled) return

    let cancelled = false

    const fetchEvents = async () => {
      try {
        let userPositionLat: number | undefined
        let userPositionLong: number | undefined

        if (isNearToMe) {
          const position = await getCurrentPosition()
          if (!position) {
            if (!cancelled) {
              setLocationDenied(true)
              setLoading(false)
            }
            return
          }
          userPositionLat = position.latitude
          userPositionLong = position.longitude
        }

        const response = await apiService.events.eventControllerFindManyV1({
          isNearToMe,
          isSoon,
          limit: 10,
          page: 1,
          userPositionLat,
          userPositionLong,
          search: search?.trim() ? search.trim() : undefined,
        })

        const paginated = response as unknown as { data: EventResDto[] }
        if (!cancelled) setEvents(paginated.data ?? [])
      } catch (error) {
        console.error("Failed to fetch events:", error)
        if (!cancelled) setEvents([])
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void fetchEvents()

    return () => {
      cancelled = true
    }
  }, [controlled, isNearToMe, isSoon, getCurrentPosition, search])

  const displayEvents = controlled ? eventsFromParent : events
  const displayLoading = controlled ? (loadingFromParent ?? false) : loading

  if (!controlled && locationDenied) return null

  if (displayLoading) {
    return (
      <div data-testid="events-horizontal-list">
        <HorizontalList title={title} onViewAll={onViewAll}>
          {[1, 2, 3].map(i => (
            <div
              key={i}
              className="min-w-[260px] w-[260px] h-[200px] bg-muted/20 animate-pulse rounded-xl"
            />
          ))}
        </HorizontalList>
      </div>
    )
  }

  if (!displayEvents.length) {
    if (!search?.trim()) return null

    return (
      <div data-testid="events-horizontal-list">
        <HorizontalList title={title} onViewAll={onViewAll}>
          <div className="min-w-full py-6 text-sm text-muted-foreground">
            Aucun événement trouvé pour "{search.trim()}".
          </div>
        </HorizontalList>
      </div>
    )
  }

  return (
    <div data-testid="events-horizontal-list">
      <HorizontalList title={title} onViewAll={onViewAll}>
        {displayEvents.map(event => (
          <div key={event.id} className="snap-center">
            <EventApiCard event={event} />
          </div>
        ))}
      </HorizontalList>
    </div>
  )
}
