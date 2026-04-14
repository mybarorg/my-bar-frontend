import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { ArrowLeft, Calendar, MapPin, Clock, Share2, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import type { EventResDto } from "@/api/models/EventResDto"
import { apiService } from "@/services/api"
import { format } from "date-fns"
import { fr } from "date-fns/locale"
import { useAuth } from "@/hooks/useAuth"

export default function EventDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [event, setEvent] = useState<EventResDto | null>(null)
  const [loading, setLoading] = useState(true)

  const [userEventId, setUserEventId] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const fetchEventData = async () => {
      if (!id) return
      try {
        const data = await apiService.events.eventControllerFindOneV1({ id })
        setEvent(data as unknown as EventResDto)

        if (user) {
          const myEvents =
            await apiService.userEvents.userEventControllerGetMyEventsV1()
          const userEvent = myEvents.find(ue => ue.event.id === id)
          if (userEvent) {
            setUserEventId(userEvent.id)
          }
        }
      } catch (error) {
        console.error("Failed to fetch event data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchEventData()
  }, [id, user])

  const handleRegister = async () => {
    if (!event) return
    if (!user) {
      navigate("/login", { state: { from: `/events/${id}` } })
      return
    }

    setIsSubmitting(true)
    try {
      const res = await apiService.userEvents.userEventControllerCreateV1({
        requestBody: {
          userId: user.id,
          eventId: event.id,
        },
      })
      setUserEventId(res.id)
      setEvent(prev =>
        prev
          ? {
              ...prev,
              currentCapacity: prev.currentCapacity + 1,
              isFull: prev.currentCapacity + 1 >= prev.capacity,
            }
          : null
      )
    } catch (error) {
      console.error("Failed to register for event:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleUnregister = async () => {
    if (!userEventId || !event) return
    setIsSubmitting(true)
    try {
      await apiService.userEvents.userEventControllerDeleteV1({
        id: userEventId,
      })
      setUserEventId(null)
      setEvent(prev =>
        prev
          ? {
              ...prev,
              currentCapacity: prev.currentCapacity - 1,
              isFull: false,
            }
          : null
      )
    } catch (error) {
      console.error("Failed to unregister from event:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground animate-pulse">Chargement...</p>
      </div>
    )
  }

  if (!event) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center p-8">
          <h2 className="text-xl font-semibold mb-2">Événement introuvable</h2>
          <Button onClick={() => navigate(-1)}>Retour</Button>
        </div>
      </div>
    )
  }

  const { bar } = event

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Hero Header */}
      <div className="relative h-48 w-full bg-gradient-to-br from-primary/20 via-primary/10 to-background flex items-center justify-center overflow-hidden">
        {event.favoritePicture || bar?.favoritePicture ? (
          <img
            src={event.favoritePicture || bar?.favoritePicture}
            alt={event.title}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <Calendar className="h-16 w-16 text-primary/60 relative z-10" />
        )}
        <div className="absolute inset-0 bg-gradient-to-br from-black/50 via-black/20 to-transparent" />

        <div className="absolute top-0 left-0 p-4 z-20">
          <Button
            variant="secondary"
            size="icon"
            className="rounded-full bg-background/20 backdrop-blur-md hover:bg-background/40 text-foreground border-none"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </div>
      </div>

      <div className="px-5 -mt-8 relative z-20 space-y-6">
        <div>
          <div className="flex items-center justify-between mb-2">
            <div>
              {event.isFinished ? (
                <Badge
                  variant="secondary"
                  className="bg-secondary text-secondary-foreground"
                >
                  Terminé
                </Badge>
              ) : event.isStarted ? (
                <Badge className="bg-green-500 hover:bg-green-600">
                  En cours
                </Badge>
              ) : (
                <Badge
                  variant="outline"
                  className="bg-background border-primary/50 text-primary"
                >
                  À venir
                </Badge>
              )}
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full bg-background shadow-sm border"
            >
              <Share2 className="h-5 w-5" />
            </Button>
          </div>
          <h1 className="text-3xl font-bold mb-2">{event.title}</h1>
          <div className="flex items-center gap-2 text-muted-foreground mb-4">
            <Users className="h-4 w-4" />
            <span>
              {event.currentCapacity} / {event.capacity} participants
            </span>
            {event.isFull && (
              <Badge variant="destructive" className="ml-2 py-0 border-none">
                Complet
              </Badge>
            )}
          </div>
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="bg-secondary/20 border-none shadow-none">
            <CardContent className="p-3 flex flex-col items-center justify-center text-center gap-1">
              <Calendar className="h-5 w-5 text-primary mb-1" />
              <span className="text-xs text-muted-foreground">Date</span>
              <span className="font-semibold text-sm">
                {format(new Date(event.startDate), "d MMMM yyyy", {
                  locale: fr,
                })}
              </span>
            </CardContent>
          </Card>
          <Card className="bg-secondary/20 border-none shadow-none">
            <CardContent className="p-3 flex flex-col items-center justify-center text-center gap-1">
              <Clock className="h-5 w-5 text-primary mb-1" />
              <span className="text-xs text-muted-foreground">Horaire</span>
              <span className="font-semibold text-sm">
                {format(new Date(event.startDate), "HH:mm")} -{" "}
                {format(new Date(event.finishDate), "HH:mm")}
              </span>
            </CardContent>
          </Card>
        </div>

        {/* Description */}
        {event.description && (
          <div className="space-y-2">
            <h3 className="font-bold text-lg">À propos</h3>
            <p className="text-muted-foreground leading-relaxed">
              {event.description}
            </p>
          </div>
        )}

        {event.url && (
          <div className="space-y-2">
            <h3 className="font-bold text-lg">Lien externe</h3>
            <a
              href={event.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline break-all"
            >
              {event.url}
            </a>
          </div>
        )}

        {/* Location / Bar */}
        <div className="space-y-3">
          <h3 className="font-bold text-lg">Lieu</h3>
          <Card
            className="border-none shadow-sm bg-card cursor-pointer hover:bg-secondary/50 transition-colors"
            onClick={() => navigate(`/bar/${bar?.id}`)}
          >
            <CardContent className="p-4 flex items-center gap-4">
              <div className="flex-1 min-w-0">
                <h4 className="font-bold truncate">{bar?.name}</h4>
                <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">
                    {bar?.address}, {bar?.city}
                  </span>
                </div>
              </div>
              <div className="shrink-0">
                <Button variant="secondary" size="sm">
                  Voir le bar
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-background/80 backdrop-blur-md border-t z-40 flex gap-4">
        {userEventId ? (
          <Button
            variant="destructive"
            className="w-full"
            disabled={isSubmitting || event.isFinished}
            onClick={handleUnregister}
          >
            {isSubmitting ? "Désinscription..." : "Se désinscrire"}
          </Button>
        ) : (
          <Button
            className="w-full"
            disabled={isSubmitting || event.isFull || event.isFinished}
            onClick={handleRegister}
          >
            {isSubmitting
              ? "Inscription..."
              : event.isFull
                ? "Complet"
                : "S'inscrire"}
          </Button>
        )}
      </div>
    </div>
  )
}
