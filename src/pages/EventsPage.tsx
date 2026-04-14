import { useState } from "react"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { useNavigate } from "react-router-dom"
import { EventsHorizontalList } from "@/components/home/EventsHorizontalList"
import { MyEventsHorizontalList } from "@/components/home/MyEventsHorizontalList"

export default function EventsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-background/80 backdrop-blur-md border-b p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Événements</h1>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher un événement..."
            className="pl-9 bg-secondary/50 border-none"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="p-5 space-y-8">
        {/* Mes billets */}
        <MyEventsHorizontalList />

        {/* Prochainement */}
        <EventsHorizontalList
          title="Prochainement"
          isSoon={true}
          isNearToMe={false}
          onViewAll={() => navigate("/events")}
        />

        {/* Proche de vous */}
        <EventsHorizontalList
          title="Proche de vous"
          isSoon={false}
          isNearToMe={true}
          onViewAll={() => navigate("/events")}
        />

        {/* Tous les événements */}
        <EventsHorizontalList
          title="Tous les événements"
          isSoon={false}
          isNearToMe={false}
        />
      </div>
    </div>
  )
}
