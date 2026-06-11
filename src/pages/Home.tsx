import { useState, useEffect } from "react"
import { useAuth } from "@/hooks/useAuth"
import { useIsMobile } from "@/hooks/use-mobile"
import { Search } from "@/components/Search"
import { CategorySection } from "@/components/home/CategorySection"
import { BarsHorizontalList } from "@/components/home/BarsHorizontalList"
import { EventsHorizontalList } from "@/components/home/EventsHorizontalList"
import { QRCodeSection } from "@/components/home/QRCodeSection"
import { FilterPopup } from "@/components/home/FilterPopup"
import { MapComponent } from "@/components/Map"
import { useNavigate } from "react-router-dom"
import { CitySelector, type CityData } from "@/components/CitySelector"
import { Preferences } from "@capacitor/preferences"
import { MapPin, Building2, SlidersHorizontal, PlusSquare } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Card, CardContent } from "@/components/ui/card"
import { useGeolocation } from "@/hooks/useGeolocation"
import { AppLogo } from "@/components/app-logo"

export default function Home() {
  const { isLoading: authLoading, isAuthenticated, user } = useAuth()
  const { permissionStatus } = useGeolocation()
  const navigate = useNavigate()
  const isMobileView = useIsMobile()

  const [selectedCity, setSelectedCity] = useState<CityData | null>(null)
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([])
  const [cityModalOpen, setCityModalOpen] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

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

  const categoryIds =
    selectedCategoryIds.length > 0 ? selectedCategoryIds : undefined

  if (isMobileView) {
    return (
      <div className="flex flex-col gap-6 pb-24 pt-4 px-4 max-w-md mx-auto w-full">
        {/* 1. Search Bar */}
        <div className="sticky top-0 z-20 bg-background/80 backdrop-blur-md py-2 -mx-4 px-4">
          <div className="flex items-center gap-3">
            <AppLogo withName={false} />
            <Search
              placeholder="Bar, ville, ambiance..."
              className="shadow-sm flex-1"
              readOnly
              onClick={() => navigate("/search")}
            />
          </div>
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
              Sélectionnez une ville pour profiter des recommandations de bars
              et événements autour de vous.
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

        <Card
          className="cursor-pointer hover:bg-muted/50 transition-colors border-dashed"
          onClick={() => navigate("/suggest-bar")}
        >
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <PlusSquare className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-medium">Suggérer un bar</p>
              <p className="text-sm text-muted-foreground">
                Proposer un établissement
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex flex-1">
      <main className="flex-1 min-w-0 isolate">
        <div
          className="max-w-7xl mx-auto px-4 md:px-8 pt-8 pb-12 space-y-8"
          key={refreshKey}
        >
          {/* Search + City row */}
          <div className="flex items-center justify-between gap-3">
            <Search
              placeholder="Bar, ville, ambiance..."
              variant="default"
              className="flex-1 max-w-[600px] mx-0"
              readOnly
              onClick={() => navigate("/search")}
            />
            <div className="flex items-center gap-3">
              <FilterPopup
                selectedCategoryIds={selectedCategoryIds}
                onApply={setSelectedCategoryIds}
                trigger={
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-12 px-4 gap-2 shrink-0 rounded-xl"
                  >
                    <SlidersHorizontal className="h-4 w-4" />
                    <span className="hidden sm:inline">Filtres</span>
                    {selectedCategoryIds.length > 0 && (
                      <span className="ml-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-semibold text-primary-foreground">
                        {selectedCategoryIds.length}
                      </span>
                    )}
                  </Button>
                }
              />
              <Popover open={cityModalOpen} onOpenChange={setCityModalOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-12 px-4 gap-2 shrink-0 rounded-xl"
                  >
                    <Building2 className="h-4 w-4" />
                    <span className="hidden sm:inline">
                      {selectedCity ? selectedCity.name : "Ville"}
                    </span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent
                  align="end"
                  sideOffset={8}
                  className="w-[min(24rem,calc(100vw-2rem))] rounded-2xl p-6 shadow-xl"
                >
                  <h2 className="text-lg font-semibold mb-4">
                    Sélectionner une ville
                  </h2>
                  <CitySelector
                    onCitySelected={async city => {
                      await Preferences.set({
                        key: "city_fallback",
                        value: JSON.stringify(city),
                      })
                      setSelectedCity(city)
                      setCityModalOpen(false)
                      setRefreshKey(k => k + 1)
                    }}
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {/* Map Section */}
          <MapComponent
            className="h-[400px] w-full rounded-xl overflow-hidden border"
            compact
          />

          {/* City Fallback */}
          {permissionStatus === "denied" && !selectedCity && (
            <div className="bg-secondary/10 border rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2 text-foreground font-medium">
                <MapPin className="h-4 w-4 text-primary" />
                <h3>Géolocalisation désactivée</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Sélectionnez une ville pour profiter des recommandations de bars
                et événements autour de vous.
              </p>
            </div>
          )}

          {selectedCity && (
            <div className="flex items-center justify-between p-3 border rounded-lg bg-secondary/10">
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
                  setRefreshKey(k => k + 1)
                }}
              >
                Changer
              </button>
            </div>
          )}

          {/* Bars à proximité */}
          {permissionStatus === "granted" && (
            <BarsHorizontalList
              title={
                selectedCity
                  ? `Bars à ${selectedCity.name}`
                  : "Bars à proximité"
              }
              isNearToMe={true}
              variant="grid"
              categoryIds={categoryIds}
            />
          )}

          {/* Favoris */}
          {isAuthenticated && (
            <BarsHorizontalList
              title="Vos bars favoris"
              liked={true}
              user={user ?? undefined}
              variant="grid"
              categoryIds={categoryIds}
            />
          )}

          {/* QR Code Section */}
          <QRCodeSection />

          {/* Événements */}
          <EventsHorizontalList
            title="Événements à proximité"
            isNearToMe={true}
            isSoon={false}
            variant="grid"
            onViewAll={() => navigate("/events?scope=near")}
          />

          {/* Recommandés */}
          <BarsHorizontalList
            title="Recommandés pour vous"
            variant="grid"
            categoryIds={categoryIds}
          />
        </div>
      </main>
    </div>
  )
}
