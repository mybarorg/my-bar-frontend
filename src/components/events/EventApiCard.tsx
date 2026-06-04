import type { EventResDto } from "@/api/models/EventResDto"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, MapPin, Users, Music } from "lucide-react"
import { useNavigate } from "react-router-dom"

type EventApiCardProps = Readonly<{
  event: EventResDto
  onClick?: () => void
}>

export function EventApiCard({ event, onClick }: EventApiCardProps) {
  const navigate = useNavigate()

  const handleClick = () => {
    if (onClick) {
      onClick()
    } else {
      navigate(`/events/${event.id}`)
    }
  }

  const getStatusBadge = () => {
    if (event.isFinished)
      return (
        <Badge variant="secondary" className="text-xs">
          Terminé
        </Badge>
      )
    if (event.isStarted)
      return (
        <Badge className="text-xs bg-green-500 hover:bg-green-600">
          En cours
        </Badge>
      )
    return (
      <Badge
        variant="outline"
        className="text-xs border-primary/50 text-primary"
      >
        À venir
      </Badge>
    )
  }

  const formattedDate = new Date(event.startDate).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  })

  return (
    <Card
      className="group overflow-hidden hover:shadow-md transition-all duration-300 cursor-pointer border-primary/10"
      onClick={handleClick}
    >
      {/* Image */}
      <div className="relative aspect-[16/9] overflow-hidden bg-muted">
        {event.favoritePicture ? (
          <img
            src={event.favoritePicture}
            alt={event.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-muted">
            <Music className="h-10 w-10 text-muted-foreground/20" />
          </div>
        )}
        <div className="absolute top-2 right-2">{getStatusBadge()}</div>
      </div>

      <CardContent className="p-3 space-y-2">
        {/* Title */}
        <h3 className="font-semibold text-sm leading-tight line-clamp-2">
          {event.title}
        </h3>

        {/* Bar name */}
        <div className="flex items-center text-xs text-muted-foreground">
          <MapPin className="h-3 w-3 mr-1.5 text-primary shrink-0" />
          <span className="truncate">{event.bar.name}</span>
        </div>

        {/* Date */}
        <div className="flex items-center text-xs text-muted-foreground">
          <Calendar className="h-3 w-3 mr-1.5 shrink-0" />
          <span>{formattedDate}</span>
        </div>

        {/* Capacity + distance */}
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Users className="h-3 w-3 shrink-0" />
            <span>
              {event.currentCapacity} / {event.capacity}
            </span>
            {event.isFull && (
              <Badge variant="destructive" className="text-xs py-0 h-4 ml-1">
                Complet
              </Badge>
            )}
          </div>
          {event.distance != null && (
            <span>
              {event.distance < 1
                ? `${Math.round(event.distance * 1000)} m`
                : `${event.distance.toFixed(1)} km`}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
