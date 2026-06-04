import { useEffect, useState } from "react"
import type { EventResDto } from "@/api/models/EventResDto"
import { HorizontalList } from "./HorizontalList"
import { EventApiCard } from "@/components/events/EventApiCard"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"
import { apiService } from "@/services/api"
import { getOffsetPageItems } from "@/lib/pagination"
import { useGeolocation } from "@/hooks/useGeolocation"

type EventsHorizontalListProps = Readonly<{
  title: string
  isNearToMe: boolean
  isSoon: boolean
  onViewAll?: () => void
  search?: string
  variant?: "horizontal" | "grid"
  barId?: string
  limit?: number
}>

export function EventsHorizontalList({
  title,
  isNearToMe,
  isSoon,
  onViewAll,
  search,
  variant = "horizontal",
  barId,
  limit,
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
          barId,
          limit: limit ?? 10,
          page: 1,
          userPositionLat,
          userPositionLong,
          search: search?.trim() ? search.trim() : undefined,
        })

        // Backend returns { data: EventResDto[], pagination: ... }
        setEvents(getOffsetPageItems<EventResDto>(response))
      } catch (error) {
        console.error("Failed to fetch events:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchEvents()
  }, [isNearToMe, isSoon, getCurrentPosition, search, barId, limit])

  if (locationDenied) return null

  if (loading) {
    if (variant === "grid") {
      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
          </div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
            {[1, 2, 3].map(i => (
              <div
                key={`skeleton-${i}`}
                className="w-full h-[200px] bg-muted/20 animate-pulse rounded-xl"
              />
            ))}
          </div>
        </div>
      )
    }

    return (
      <HorizontalList title={title} onViewAll={onViewAll}>
        {[1, 2, 3].map(i => (
          <div
            key={`skeleton-${i}`}
            className="min-w-[300px] w-[300px] h-[260px] bg-muted/20 animate-pulse rounded-xl"
          />
        ))}
      </HorizontalList>
    )
  }

  if (!events.length) {
    if (!search?.trim()) return null

    if (variant === "grid") {
      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
          </div>
          <div className="py-6 text-sm text-muted-foreground">
            Aucun événement trouvé pour "{search.trim()}".
          </div>
        </div>
      )
    }

    return (
      <HorizontalList title={title} onViewAll={onViewAll}>
        <div className="min-w-full py-6 text-sm text-muted-foreground">
          Aucun événement trouvé pour "{search.trim()}".
        </div>
      </HorizontalList>
    )
  }

  if (variant === "grid") {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
          {onViewAll && (
            <Button
              variant="ghost"
              size="sm"
              className="text-primary hover:text-primary/80 hover:bg-primary/10 -mr-2"
              onClick={onViewAll}
            >
              Voir tout <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          )}
        </div>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
          {events.map(event => (
            <EventApiCard key={event.id} event={event} />
          ))}
        </div>
      </div>
    )
  }

  return (
    <HorizontalList title={title} onViewAll={onViewAll}>
      {events.map(event => (
        <div key={event.id} className="min-w-[300px] w-[300px] snap-center">
          <EventApiCard event={event} />
        </div>
      ))}
    </HorizontalList>
  )
}
