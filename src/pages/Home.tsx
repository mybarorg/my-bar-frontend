import { useState, useEffect } from "react"
import { useAuth } from "@/hooks/useAuth"

// ... (other imports)
// Wait, I should not use ... I need to write exactly. Let's do it right.
import { Search } from "@/components/Search"
import { CategorySection } from "@/components/home/CategorySection"
import { QuickFilters } from "@/components/home/QuickFilters"
import { HorizontalList } from "@/components/home/HorizontalList"
import { BarsHorizontalList } from "@/components/home/BarsHorizontalList"
import { EventCard } from "@/components/home/EventCard"
import { QRCodeSection } from "@/components/home/QRCodeSection"

import { Event } from "@/types/event"
import { useNavigate } from "react-router-dom"
import { CitySelector, type CityData } from "@/components/CitySelector"
import { Preferences } from "@capacitor/preferences"
import { MapPin } from "lucide-react"
import { useGeolocation } from "@/hooks/useGeolocation"

// Mock Data

const mockEvents: Event[] = [
  {
    id: 1,
    title: "Soirée Jazz & Wine",
    barName: "L'Adress",
    date: "2024-12-15",
    time: "20:00",
    image:
      "https://images.unsplash.com/photo-1514525253440-b393452e3383?q=80&w=2000&auto=format&fit=crop",
    tag: "Prochainement",
    description: "Une soirée détente avec jazz live.",
    startTime: "20:00",
    barId: 2,
    type: "Concert",
    location: "Amiens",
  },
  {
    id: 2,
    title: "Happy Hour Étudiant",
    barName: "Le Baobar",
    date: "2024-12-12",
    time: "18:00",
    image:
      "https://images.unsplash.com/photo-1575444758702-4a6b9222336e?q=80&w=2070&auto=format&fit=crop",
    tag: "Liké",
    description: "Prix réduits pour les étudiants.",
    startTime: "18:00",
    barId: 1,
    type: "Soirée",
    location: "Amiens",
  },
  {
    id: 3,
    title: "Match PSG - OM",
    barName: "My Pub",
    date: "2024-12-20",
    time: "21:00",
    image:
      "https://images.unsplash.com/photo-1518091043644-c1d4457512c6?q=80&w=1931&auto=format&fit=crop",
    tag: "Sport",
    description: "Diffusion du match sur écran géant.",
    startTime: "21:00",
    barId: 3,
    type: "Sport",
    location: "Amiens",
  },
]

export default function Home() {
  const { isLoading: authLoading } = useAuth()
  const { permissionStatus } = useGeolocation()
  const navigate = useNavigate()

  const [selectedCity, setSelectedCity] = useState<CityData | null>(null)

  useEffect(() => {
    Preferences.get({ key: "city_fallback" }).then(({ value }) => {
      if (value) {
        setSelectedCity(JSON.parse(value))
      }
    })
  }, [])

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 pb-24 pt-4 px-4 max-w-md mx-auto w-full">
      {/* ... */}
      {/* 1. Search Bar */}
      <div className="sticky top-0 z-20 bg-background/80 backdrop-blur-md py-2 -mx-4 px-4">
        <Search
          placeholder="Bar, ville, ambiance..."
          className="shadow-sm"
          readOnly
          onClick={() => navigate("/search")}
        />
      </div>

      {/* 2. Categories */}
      <CategorySection />

      {/* 3. Quick Filters */}
      <QuickFilters onFilterClick={id => console.log("Filter clicked:", id)} />

      <BarsHorizontalList
        title="Liste des bars"
        onViewAll={() => navigate("/map")}
      />

      {/* 4. Horizontal Lists - Bars */}
      {permissionStatus === "denied" && !selectedCity && (
        <div className="bg-secondary/10 border rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-2 text-foreground font-medium">
            <MapPin className="h-4 w-4 text-primary" />
            <h3>Géolocalisation désactivée</h3>
          </div>
          <p className="text-sm text-muted-foreground">
            Sélectionnez une ville pour profiter des recommandations de bars et
            événements autour de vous.
          </p>
          <CitySelector
            onCitySelected={async city => {
              await Preferences.set({
                key: "city_fallback",
                value: JSON.stringify(city),
              })
              setSelectedCity(city)
              window.location.reload()
            }}
          />
        </div>
      )}

      {selectedCity && (
        <div className="flex items-center justify-between p-3 border rounded-lg bg-secondary/10 mb-[-12px]">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary" />
            <span className="font-medium text-sm">
              Autour de {selectedCity.name}
            </span>
          </div>
          <button
            className="text-xs font-semibold text-primary underline"
            onClick={async () => {
              await Preferences.remove({ key: "city_fallback" })
              setSelectedCity(null)
              window.location.reload()
            }}
          >
            Changer
          </button>
        </div>
      )}

      {permissionStatus === "granted" && (
        <BarsHorizontalList
          title={
            selectedCity ? `Bars à ${selectedCity.name}` : "Bars à proximité"
          }
          isNearToMe={true}
          onViewAll={() => navigate("/map")}
        />
      )}

      {/* 4. QR Code Section */}
      <QRCodeSection />

      {/* 5. Events Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight">
            Événements à ne pas manquer
          </h2>
          <span className="text-xs text-muted-foreground cursor-pointer hover:text-primary">
            Voir tout
          </span>
        </div>

        <div className="space-y-4">
          {/* Featured Event (First one large) */}
          <div className="w-full">
            <EventCard
              event={mockEvents[0]}
              onClick={() => navigate(`/events/${mockEvents[0].id}`)}
            />
          </div>

          {/* Horizontal List for other events */}
          <HorizontalList title="Prochainement">
            {mockEvents.slice(1).map(event => (
              <EventCard
                key={event.id}
                event={event}
                onClick={() => navigate(`/events/${event.id}`)}
              />
            ))}
          </HorizontalList>
        </div>
      </div>

      {/* 6. Another Bar List (e.g., Recently Viewed or Suggestions) */}
      {/* 6. Another Bar List (e.g., Recently Viewed or Suggestions) */}
      {/* 6. Another Bar List (e.g., Recently Viewed or Suggestions) */}
      <BarsHorizontalList title="Recommandés pour vous" />
    </div>
  )
}
