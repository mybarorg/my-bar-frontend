import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, MapPin } from "lucide-react"
import { Event } from "@/types/event"

interface EventCardProps {
    event: Event
    onClick?: () => void
}

export function EventCard({ event, onClick }: EventCardProps) {
    return (
        <Card
            className="min-w-[280px] w-[280px] snap-center overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer group border-primary/10"
            onClick={onClick}
        >
            <div className="relative h-32 overflow-hidden">
                {event.image ? (
                    <img
                        src={event.image}
                        alt={event.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                ) : (
                    <div className="w-full h-full bg-muted flex items-center justify-center">
                        <Calendar className="h-10 w-10 text-muted-foreground/50" />
                    </div>
                )}
                {event.tag && (
                    <Badge className="absolute top-2 right-2 bg-primary/90 hover:bg-primary backdrop-blur-sm">
                        {event.tag}
                    </Badge>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-60" />
                <div className="absolute bottom-2 left-2 right-2">
                    <h3 className="text-white font-semibold truncate text-lg shadow-sm">{event.title}</h3>
                </div>
            </div>
            <CardContent className="p-3 space-y-2">
                <div className="flex items-center text-sm text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5 mr-1.5 text-primary" />
                    <span className="truncate font-medium">{event.barName}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center text-muted-foreground bg-muted/50 px-2 py-1 rounded-md">
                        <Calendar className="h-3 w-3 mr-1.5" />
                        <span>{new Date(event.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</span>
                        {event.time && <span className="ml-1">• {event.time}</span>}
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
