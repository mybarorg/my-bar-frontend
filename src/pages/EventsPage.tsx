import { useState } from "react"
import { Search, SlidersHorizontal, MapPin } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet"
import { Label } from "@/components/ui/label"
import { EventCard } from "@/components/EventCard"
import events from "@/mocks/events_mocks"
import { EventType } from "@/types/event"

export default function EventsPage() {
    const [searchQuery, setSearchQuery] = useState("")
    const [selectedType, setSelectedType] = useState<EventType | "All">("All")
    const [selectedCity, setSelectedCity] = useState<string | "All">("All")

    const filteredEvents = events.filter(event => {
        const matchesSearch = event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            event.description.toLowerCase().includes(searchQuery.toLowerCase())
        const matchesType = selectedType === "All" || event.type === selectedType
        const matchesCity = selectedCity === "All" || event.location === selectedCity
        return matchesSearch && matchesType && matchesCity
    })

    const upcomingEvents = filteredEvents.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    const nearEvents = filteredEvents.filter(e => e.location === "Amiens") // Mock location logic

    return (
        <div className="min-h-screen bg-background pb-24">
            {/* Header */}
            <div className="sticky top-0 z-20 bg-background/80 backdrop-blur-md border-b p-4 space-y-4">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold">Événements</h1>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        <span>Amiens</span>
                    </div>
                </div>

                <div className="flex gap-2">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Rechercher un événement..."
                            className="pl-9 bg-secondary/50 border-none"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <Sheet>
                        <SheetTrigger asChild>
                            <Button variant="outline" size="icon" className="shrink-0">
                                <SlidersHorizontal className="h-4 w-4" />
                            </Button>
                        </SheetTrigger>
                        <SheetContent>
                            <SheetHeader>
                                <SheetTitle>Filtres</SheetTitle>
                                <SheetDescription>
                                    Affinez votre recherche d'événements
                                </SheetDescription>
                            </SheetHeader>
                            <div className="py-6 space-y-6">
                                <div className="space-y-2">
                                    <Label>Type d'événement</Label>
                                    <div className="flex flex-wrap gap-2">
                                        {["All", "Concert", "Soirée", "Sport", "Culture", "Autre"].map((type) => (
                                            <Badge
                                                key={type}
                                                variant={selectedType === type ? "default" : "outline"}
                                                className="cursor-pointer"
                                                onClick={() => setSelectedType(type as any)}
                                            >
                                                {type === "All" ? "Tout" : type}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label>Ville</Label>
                                    <div className="flex flex-wrap gap-2">
                                        {["All", "Amiens", "Paris", "Lille"].map((city) => (
                                            <Badge
                                                key={city}
                                                variant={selectedCity === city ? "default" : "outline"}
                                                className="cursor-pointer"
                                                onClick={() => setSelectedCity(city)}
                                            >
                                                {city === "All" ? "Toutes" : city}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            </div>

            <div className="p-5 space-y-8">
                {/* Upcoming Section */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-bold">Prochainement</h2>
                    </div>
                    <div className="flex gap-4 overflow-x-auto pb-4 -mx-5 px-5 scrollbar-hide">
                        {upcomingEvents.slice(0, 5).map((event) => (
                            <div key={event.id} className="w-[280px] flex-shrink-0">
                                <EventCard event={event} />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Near You Section */}
                {nearEvents.length > 0 && (
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-bold">Proche de vous</h2>
                        </div>
                        <div className="flex gap-4 overflow-x-auto pb-4 -mx-5 px-5 scrollbar-hide">
                            {nearEvents.map((event) => (
                                <div key={event.id} className="w-[280px] flex-shrink-0">
                                    <EventCard event={event} />
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* All Events Grid */}
                <div className="space-y-4">
                    <h2 className="text-lg font-bold">Tous les événements</h2>
                    <div className="grid gap-4 sm:grid-cols-2">
                        {filteredEvents.map((event) => (
                            <EventCard key={event.id} event={event} />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}
