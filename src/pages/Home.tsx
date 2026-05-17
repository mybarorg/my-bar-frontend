import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"
import type { CityData } from "@/components/CitySelector"
import { Preferences } from "@capacitor/preferences"
import { useGeolocation } from "@/hooks/useGeolocation"
import { useMediaQuery } from "@/hooks/useMediaQuery"
import { useHomeBarsFeed } from "@/hooks/useHomeBarsFeed"
import { useHomeEventsNear } from "@/hooks/useHomeEventsNear"
import { HomeDesktopExperience } from "@/components/home/HomeDesktopExperience"
import { HomeMobileExperience } from "@/components/home/HomeMobileExperience"
import type { HomeFeedsState } from "@/components/home/HomeDesktopExperience"

export default function Home() {
  const { isLoading: authLoading, isAuthenticated, user } = useAuth()
  const { permissionStatus } = useGeolocation()
  const navigate = useNavigate()
  const isDesktop = useMediaQuery("(min-width: 1024px)")

  const [selectedCity, setSelectedCity] = useState<CityData | null>(null)

  useEffect(() => {
    Preferences.get({ key: "city_fallback" }).then(({ value }) => {
      if (value) {
        setSelectedCity(JSON.parse(value))
      }
    })
  }, [])

  const geoGranted = permissionStatus === "granted"

  const feedAll = useHomeBarsFeed("all")
  const feedNear = useHomeBarsFeed("near", { enabled: geoGranted })
  const feedLiked = useHomeBarsFeed("liked", {
    userId: user?.id,
    enabled: isAuthenticated,
  })
  const feedRecommended = useHomeBarsFeed("recommended")
  const feedEvents = useHomeEventsNear(geoGranted)

  const feeds: HomeFeedsState = {
    all: feedAll,
    near: feedNear,
    liked: feedLiked,
    recommended: feedRecommended,
    events: feedEvents,
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  const shellProps = {
    navigate,
    permissionStatus,
    selectedCity,
    setSelectedCity,
    isAuthenticated,
    user: user ?? null,
    feeds,
  }

  if (isDesktop) {
    return <HomeDesktopExperience {...shellProps} />
  }

  return <HomeMobileExperience {...shellProps} />
}
