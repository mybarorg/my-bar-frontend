import { useEffect, useState } from "react"
import type { EventResDto } from "@/api/models/EventResDto"
import { apiService } from "@/services/api"
import { useGeolocation } from "@/hooks/useGeolocation"

export function useHomeEventsNear(enabled: boolean) {
  const { getCurrentPosition } = useGeolocation()
  const [events, setEvents] = useState<EventResDto[]>([])
  const [loading, setLoading] = useState(enabled)

  useEffect(() => {
    if (!enabled) {
      setEvents([])
      setLoading(false)
      return
    }

    let cancelled = false

    const run = async () => {
      setLoading(true)
      try {
        const position = await getCurrentPosition()
        if (!position) {
          if (!cancelled) {
            setEvents([])
            setLoading(false)
          }
          return
        }

        const response = await apiService.events.eventControllerFindManyV1({
          isNearToMe: true,
          isSoon: false,
          limit: 12,
          page: 1,
          userPositionLat: position.latitude,
          userPositionLong: position.longitude,
        })

        const paginated = response as unknown as { data: EventResDto[] }
        if (!cancelled) setEvents(paginated.data ?? [])
      } catch {
        if (!cancelled) setEvents([])
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void run()

    return () => {
      cancelled = true
    }
  }, [enabled, getCurrentPosition])

  return { events, loading }
}
