import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, Clock, MapPin } from "lucide-react"

// Mock data pour les événements
const events = [
    {
        id: 1,
        title: "Soirée Bière Artisanale",
        date: "2024-01-15",
        time: "19:00",
        location: "Le Baobar",
        type: "Dégustation",
        description: "Découvrez les meilleures bières artisanales de la région"
    },
    {
        id: 2,
        title: "Concert Jazz",
        date: "2024-01-20",
        time: "20:30",
        location: "Le Bar du Coin",
        type: "Concert",
        description: "Soirée jazz avec le groupe local 'Paris Swing'"
    },
    {
        id: 3,
        title: "Quiz Night",
        date: "2024-01-25",
        time: "19:30",
        location: "Le Café des Arts",
        type: "Animation",
        description: "Venez tester vos connaissances en équipe !"
    }
]

export function EventsList() {
    return (
        <div className="space-y-4">
            {events.map((event) => (
                <Card key={event.id} className="hover:shadow-md transition-shadow">
                    <CardHeader>
                        <div className="flex items-start justify-between">
                            <div>
                                <CardTitle className="text-lg">{event.title}</CardTitle>
                                <CardDescription className="mt-1">{event.description}</CardDescription>
                            </div>
                            <Badge variant="secondary">{event.type}</Badge>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                                <Calendar className="h-4 w-4" />
                                <span>{new Date(event.date).toLocaleDateString('fr-FR')}</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <Clock className="h-4 w-4" />
                                <span>{event.time}</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <MapPin className="h-4 w-4" />
                                <span>{event.location}</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    )
}
