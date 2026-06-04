import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { apiService } from "@/services/api"
import { EventApiCard } from "@/components/events/EventApiCard"
import type { EventResDto } from "@/api/models/EventResDto"
import { ArrowLeft, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { getOffsetPageItems } from "@/lib/pagination"
import { useIsMobile } from "@/hooks/use-mobile"

export default function BarEventsPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const isMobile = useIsMobile()
  const [events, setEvents] = useState<EventResDto[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchEvents = async () => {
      if (!id) return
      setIsLoading(true)
      try {
        const response = await apiService.events.eventControllerFindManyV1({
          isNearToMe: false,
          isSoon: false,
          barId: id,
          limit: 50,
          page: 1,
        })
        setEvents(getOffsetPageItems<EventResDto>(response))
      } catch (error) {
        console.error("Failed to fetch bar events", error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchEvents()
  }, [id])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    )
  }

  if (isMobile) {
    return (
      <div className="min-h-screen bg-background pb-8">
        <div className="sticky top-0 z-20 bg-background/80 backdrop-blur-md border-b">
          <div className="flex items-center p-4 gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate(-1)}
              className="-ml-2"
            >
              <ArrowLeft className="h-6 w-6" />
            </Button>
            <div>
              <h1 className="font-bold text-lg">Événements</h1>
            </div>
          </div>
        </div>

        <div className="p-5 space-y-4">
          {events.length > 0 ? (
            events.map(event => <EventApiCard key={event.id} event={event} />)
          ) : (
            <div className="text-center py-10 text-muted-foreground">
              <p>Aucun événement à venir pour ce bar.</p>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 min-h-0 overflow-y-auto">
      <div className="max-w-7xl mx-auto px-4 md:px-8 pt-6 pb-12 space-y-6">
        <h1 className="text-2xl font-bold">Événements</h1>

        {events.length > 0 ? (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-4">
            {events.map(event => (
              <EventApiCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <div className="text-center py-10 text-muted-foreground">
            <p>Aucun événement à venir pour ce bar.</p>
          </div>
        )}
      </div>
    </div>
  )
}
