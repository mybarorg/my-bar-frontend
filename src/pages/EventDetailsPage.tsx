import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { ArrowLeft, Calendar, MapPin, Clock, Share2, Music } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Event } from "@/types/event"
import events from "@/mocks/events_mocks"
import bars from "@/mocks/bars_mocks"

export default function EventDetailsPage() {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const [event, setEvent] = useState<Event | null>(null)

    useEffect(() => {
        if (id) {
            const foundEvent = events.find(e => e.id === parseInt(id))
            setEvent(foundEvent || null)
        }
    }, [id])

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

    const bar = bars.find(b => b.id === event.barId)

    return (
        <div className="min-h-screen bg-background pb-24">
            {/* Hero Image */}
            <div className="relative h-72 w-full">
                <img
                    src={event.image || bar?.image}
                    alt={event.title}
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/20" />

                <div className="absolute top-0 left-0 p-4">
                    <Button
                        variant="secondary"
                        size="icon"
                        className="rounded-full bg-background/20 backdrop-blur-md hover:bg-background/40 text-white border-none"
                        onClick={() => navigate(-1)}
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                </div>
            </div>

            <div className="px-5 -mt-8 relative z-10 space-y-6">
                <div>
                    <div className="flex items-center justify-between mb-2">
                        <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20">
                            {event.type}
                        </Badge>
                        <Button variant="ghost" size="icon" className="rounded-full">
                            <Share2 className="h-5 w-5" />
                        </Button>
                    </div>
                    <h1 className="text-3xl font-bold mb-2">{event.title}</h1>
                    {event.subType && (
                        <div className="flex items-center gap-2 text-muted-foreground mb-4">
                            <Music className="h-4 w-4" />
                            <span>{event.subType}</span>
                        </div>
                    )}
                </div>

                {/* Info Cards */}
                <div className="grid grid-cols-2 gap-3">
                    <Card className="bg-secondary/20 border-none shadow-none">
                        <CardContent className="p-3 flex flex-col items-center justify-center text-center gap-1">
                            <Calendar className="h-5 w-5 text-primary mb-1" />
                            <span className="text-xs text-muted-foreground">Date</span>
                            <span className="font-semibold text-sm">
                                {new Date(event.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}
                            </span>
                        </CardContent>
                    </Card>
                    <Card className="bg-secondary/20 border-none shadow-none">
                        <CardContent className="p-3 flex flex-col items-center justify-center text-center gap-1">
                            <Clock className="h-5 w-5 text-primary mb-1" />
                            <span className="text-xs text-muted-foreground">Heure</span>
                            <span className="font-semibold text-sm">
                                {event.startTime} {event.endTime ? `- ${event.endTime}` : ''}
                            </span>
                        </CardContent>
                    </Card>
                </div>

                {/* Description */}
                <div className="space-y-2">
                    <h3 className="font-bold text-lg">À propos</h3>
                    <p className="text-muted-foreground leading-relaxed">
                        {event.description}
                    </p>
                </div>

                {/* Location / Bar */}
                <div className="space-y-3">
                    <h3 className="font-bold text-lg">Lieu</h3>
                    <Card
                        className="border-none shadow-sm bg-card cursor-pointer hover:bg-secondary/50 transition-colors"
                        onClick={() => navigate(`/bar/${bar?.id}`)}
                    >
                        <CardContent className="p-4 flex items-center gap-4">
                            <div className="h-12 w-12 rounded-full overflow-hidden shrink-0">
                                <img
                                    src={bar?.image}
                                    alt={bar?.name}
                                    className="h-full w-full object-cover"
                                />
                            </div>
                            <div className="flex-1 min-w-0">
                                <h4 className="font-bold truncate">{bar?.name}</h4>
                                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                    <MapPin className="h-3.5 w-3.5" />
                                    <span className="truncate">{bar?.address}</span>
                                </div>
                            </div>
                            <div className="shrink-0">
                                <Button variant="secondary" size="sm">
                                    Voir
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 pt-2">
                    {event.tags?.map((tag) => (
                        <Badge key={tag} variant="outline" className="text-muted-foreground">
                            #{tag}
                        </Badge>
                    ))}
                </div>
            </div>
        </div>
    )
}
