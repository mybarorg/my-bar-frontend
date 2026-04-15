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
}

export function EventsHorizontalList({
  title,
  isNearToMe,
  isSoon,
  onViewAll,
  search,
}: EventsHorizontalListProps) {
  const { getCurrentPosition } = useGeolocation()
  const [events, setEvents] = useState<EventResDto[]>([])
  const [loading, setLoading] = useState(true)
  const [locationDenied, setLocationDenied] = useState(false)

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        let userPositionLat: number | undefined
        let userPositionLong: number | undefined

        if (isNearToMe) {
          const position = await getCurrentPosition()
          if (!position) {
            setLocationDenied(true)
            setLoading(false)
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

        // Backend returns { data: EventResDto[], pagination: ... }
        const paginated = response as unknown as { data: EventResDto[] }
        setEvents(paginated.data ?? [])
      } catch (error) {
        console.error("Failed to fetch events:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchEvents()
  }, [isNearToMe, isSoon, getCurrentPosition, search])

  if (locationDenied) return null

  if (loading) {
    return (
      <HorizontalList title={title} onViewAll={onViewAll}>
        {[1, 2, 3].map(i => (
          <div
            key={i}
            className="min-w-[260px] w-[260px] h-[200px] bg-muted/20 animate-pulse rounded-xl"
          />
        ))}
      </HorizontalList>
    )
  }

  if (!events.length) {
    if (!search?.trim()) return null

    return (
      <HorizontalList title={title} onViewAll={onViewAll}>
        <div className="min-w-full py-6 text-sm text-muted-foreground">
          Aucun événement trouvé pour "{search.trim()}".
        </div>
      </HorizontalList>
    )
  }

  return (
    <HorizontalList title={title} onViewAll={onViewAll}>
      {events.map(event => (
        <div key={event.id} className="snap-center">
          <EventApiCard event={event} />
        </div>
      ))}
    </HorizontalList>
  )
}
