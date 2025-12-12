import { Event } from "@/types/event"
import { Calendar, MapPin } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { useNavigate } from "react-router-dom"
import bars from "@/mocks/bars_mocks"

interface EventCardProps {
    event: Event
}

export function EventCard({ event }: EventCardProps) {
    const navigate = useNavigate()
    const bar = bars.find(b => b.id === event.barId)

    return (
        <div
            className="group cursor-pointer space-y-2"
            onClick={() => navigate(`/events/${event.id}`)}
        >
            {/* Image Container */}
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted">
                <img
                    src={event.image || bar?.image}
                    alt={event.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute top-2 right-2">
                    <Badge variant="secondary" className="backdrop-blur-md bg-background/50">
                        {event.type}
                    </Badge>
                </div>
            </div>

            {/* Content */}
            <div className="space-y-1">
                {/* Header: Title */}
                <div className="flex items-start justify-between">
                    <h3 className="font-bold text-lg leading-tight text-foreground line-clamp-1">{event.title}</h3>
                </div>

                {/* Subtitle: Date & Time */}
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-3.5 w-3.5" />
                    <span className="truncate">
                        {new Date(event.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} • {event.startTime}
                    </span>
                </div>

                {/* Footer: Location/Bar */}
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5" />
                    <span className="truncate">
                        {bar?.name} - {event.location}
                    </span>
                </div>
            </div>
        </div>
    )
}
