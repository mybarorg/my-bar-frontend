import type { UserResDto } from "@/api/models/UserResDto"
import type { CityData } from "@/components/CitySelector"
import { Search } from "@/components/Search"
import { CategorySection } from "@/components/home/CategorySection"
import { BarsHorizontalList } from "@/components/home/BarsHorizontalList"
import { EventsHorizontalList } from "@/components/home/EventsHorizontalList"
import { QRCodeSection } from "@/components/home/QRCodeSection"
import { CitySelector } from "@/components/CitySelector"
import { Preferences } from "@capacitor/preferences"
import { MapPin } from "lucide-react"
import type { HomeFeedsState } from "@/components/home/HomeDesktopExperience"

export type HomeMobileExperienceProps = {
  navigate: (path: string) => void
  permissionStatus: string
  selectedCity: CityData | null
  setSelectedCity: (c: CityData | null) => void
  isAuthenticated: boolean
  user: UserResDto | null
  feeds: HomeFeedsState
}

export function HomeMobileExperience({
  navigate,
  permissionStatus,
  selectedCity,
  setSelectedCity,
  isAuthenticated,
  user,
  feeds,
}: HomeMobileExperienceProps) {
  const nearTitle = selectedCity
    ? `Bars à ${selectedCity.name}`
    : "Bars à proximité"

  return (
    <div className="flex flex-col gap-6 pb-24 pt-4 px-4 max-w-lg mx-auto w-full">
      <div className="sticky top-0 z-20 bg-background/80 backdrop-blur-md py-2 -mx-4 px-4">
        <Search
          placeholder="Bar, ville, ambiance..."
          className="shadow-sm"
          readOnly
          onClick={() => navigate("/search")}
        />
      </div>

      <CategorySection layout="mobile" />

      <BarsHorizontalList
        title="Liste des bars"
        bars={feeds.all.bars}
        loading={feeds.all.loading}
      />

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
          title={nearTitle}
          isNearToMe={true}
          bars={feeds.near.bars}
          loading={feeds.near.loading}
        />
      )}

      <QRCodeSection />

      <EventsHorizontalList
        title="Événements à proximité"
        isNearToMe={true}
        isSoon={false}
        onViewAll={() => navigate("/events?scope=near")}
        events={feeds.events.events}
        loading={feeds.events.loading}
      />

      {isAuthenticated && (
        <BarsHorizontalList
          title="Vos bars favoris"
          liked={true}
          user={user ?? undefined}
          bars={feeds.liked.bars}
          loading={feeds.liked.loading}
        />
      )}

      <BarsHorizontalList
        title="Recommandés pour vous"
        recommended
        bars={feeds.recommended.bars}
        loading={feeds.recommended.loading}
      />
    </div>
  )
}
