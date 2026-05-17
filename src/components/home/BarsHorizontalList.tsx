import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { BarResDto } from "@/api/models/BarResDto"
import { HorizontalList } from "./HorizontalList"
import { BarCard } from "@/components/BarCard"
import { apiService } from "@/services/api"
import { useGeolocation } from "@/hooks/useGeolocation"
import { UserResDto } from "@/api"

interface BarsHorizontalListProps {
  title: string
  isNearToMe?: boolean
  liked?: boolean
  /** Pour le fetch automatique : recommandations */
  recommended?: boolean
  user?: UserResDto
  /** Données fournies par le parent — désactive le fetch interne */
  bars?: BarResDto[]
  loading?: boolean
}

export function BarsHorizontalList({
  title,
  isNearToMe = false,
  liked = false,
  recommended: recommendedProp,
  user,
  bars: barsFromParent,
  loading: loadingFromParent,
}: BarsHorizontalListProps) {
  const navigate = useNavigate()
  const { getCurrentPosition } = useGeolocation()
  const controlled = barsFromParent !== undefined

  const [bars, setBars] = useState<BarResDto[]>([])
  const [loading, setLoading] = useState(!controlled)
  const [locationDenied, setLocationDenied] = useState(false)

  const recommended = recommendedProp ?? title === "Recommandés pour vous"

  const handleViewAll = () => {
    if (isNearToMe) {
      navigate("/map")
    } else {
      const searchParams = new URLSearchParams()
      if (liked) searchParams.set("liked", "true")
      if (recommended) searchParams.set("recommended", "true")

      const query = searchParams.toString()
      navigate(query ? `/bars?${query}` : "/bars")
    }
  }

  useEffect(() => {
    if (controlled) return

    let cancelled = false

    const fetchBars = async () => {
      try {
        let userPositionLat: number | undefined
        let userPositionLong: number | undefined

        if (isNearToMe) {
          const position = await getCurrentPosition()
          if (!position) {
            if (!cancelled) {
              setLocationDenied(true)
              setLoading(false)
            }
            return
          }
          userPositionLat = position.latitude
          userPositionLong = position.longitude
        }

        const response = await apiService.bars.barControllerFindAllBarsV1({
          page: 1,
          limit: 10,
          isNearToMe,
          recommended,
          liked,
          ...(liked && {
            userId: user?.id,
          }),
          userPositionLat,
          userPositionLong,
        })

        const dtoList = response.data as unknown as BarResDto[]
        if (!cancelled) setBars(dtoList)
      } catch (error) {
        console.error("Failed to fetch bars:", error)
        if (!cancelled) setBars([])
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void fetchBars()

    return () => {
      cancelled = true
    }
  }, [controlled, isNearToMe, liked, recommended, user?.id, getCurrentPosition])

  const displayBars = controlled ? barsFromParent : bars
  const displayLoading = controlled ? (loadingFromParent ?? false) : loading

  if (!controlled && locationDenied) return null

  if (displayLoading) {
    return (
      <div data-testid="bars-horizontal-list">
        <HorizontalList title={title} onViewAll={handleViewAll}>
          {[1, 2, 3].map(i => (
            <div
              key={i}
              className="min-w-[280px] w-[280px] h-[300px] bg-muted/20 animate-pulse rounded-xl"
            />
          ))}
        </HorizontalList>
      </div>
    )
  }

  if (!displayBars.length) return null

  return (
    <div data-testid="bars-horizontal-list">
      <HorizontalList title={title} onViewAll={handleViewAll}>
        {displayBars.map(bar => (
          <div key={bar.id} className="min-w-[280px] w-[280px] snap-center">
            <BarCard bar={bar} onClick={() => navigate(`/bar/${bar.id}`)} />
          </div>
        ))}
      </HorizontalList>
    </div>
  )
}
