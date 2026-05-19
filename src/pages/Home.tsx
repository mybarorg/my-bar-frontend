import { useState, useEffect } from "react"
import { useAuth } from "@/hooks/useAuth"

// ... (other imports)
// Wait, I should not use ... I need to write exactly. Let's do it right.
import { Search } from "@/components/Search"
import { CategorySection } from "@/components/home/CategorySection"
import { BarsHorizontalList } from "@/components/home/BarsHorizontalList"
import { EventsHorizontalList } from "@/components/home/EventsHorizontalList"
import { QRCodeSection } from "@/components/home/QRCodeSection"
import { useNavigate } from "react-router-dom"
import { CitySelector, type CityData } from "@/components/CitySelector"
import { Preferences } from "@capacitor/preferences"
import { MapPin } from "lucide-react"
import { useGeolocation } from "@/hooks/useGeolocation"

export default function Home() {
  const { isLoading: authLoading, isAuthenticated, user } = useAuth()
  const { permissionStatus } = useGeolocation()
  const navigate = useNavigate()

  const [selectedCity, setSelectedCity] = useState<CityData | null>(null)

  useEffect(() => {
    const fetchCityFallback = async () => {
      try {
        const { value } = await Preferences.get({ key: "city_fallback" })
        if (value) {
          setSelectedCity(JSON.parse(value) as CityData)
        }
      } catch (error) {
        console.error("Failed to load city fallback from Preferences:", error)
      }
    }
    fetchCityFallback()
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

      <BarsHorizontalList title="Liste des bars" />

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
              globalThis.location.reload()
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
              globalThis.location.reload()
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
        />
      )}

      {/* 4. QR Code Section */}
      <QRCodeSection />

      {/* 5. Events Section */}
      <EventsHorizontalList
        title="Événements à proximité"
        isNearToMe={true}
        isSoon={false}
        onViewAll={() => navigate("/events?scope=near")}
      />

      {/* 6. Other Bar Lists */}
      {isAuthenticated && (
        <BarsHorizontalList
          title="Vos bars favoris"
          liked={true}
          user={user ?? undefined}
        />
      )}
      <BarsHorizontalList title="Recommandés pour vous" />
    </div>
  )
}
