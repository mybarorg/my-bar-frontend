import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { BarResDto } from "@/api/models/BarResDto"
import { HorizontalList } from "./HorizontalList"
import { BarCard } from "@/components/BarCard"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"
import { apiService } from "@/services/api"
import { getOffsetPageItems } from "@/lib/pagination"
import { useGeolocation } from "@/hooks/useGeolocation"
import { UserResDto } from "@/api"

type BarsHorizontalListProps = Readonly<{
  title: string
  isNearToMe?: boolean
  liked?: boolean
  user?: UserResDto
  variant?: "horizontal" | "grid"
  categoryIds?: string[]
}>

export function BarsHorizontalList({
  title,
  isNearToMe = false,
  liked = false,
  user,
  variant = "horizontal",
  categoryIds,
}: BarsHorizontalListProps) {
  const navigate = useNavigate()
  const { getCurrentPosition } = useGeolocation()
  const [bars, setBars] = useState<BarResDto[]>([])
  const [loading, setLoading] = useState(true)
  const [locationDenied, setLocationDenied] = useState(false)

  const navigateToMap = () => navigate("/map")

  const navigateToBarsList = () => {
    const searchParams = new URLSearchParams()
    if (liked) searchParams.set("liked", "true")
    if (title === "Recommandés pour vous")
      searchParams.set("recommended", "true")

    const query = searchParams.toString()
    navigate(query ? `/bars?${query}` : "/bars")
  }

  const handleViewAll = isNearToMe ? navigateToMap : navigateToBarsList

  useEffect(() => {
    const fetchBars = async () => {
      try {
        let userPositionLat: number | undefined
        let userPositionLong: number | undefined

        if (isNearToMe) {
          const position = await getCurrentPosition()
          if (!position) {
            setLocationDenied(true)
            setLoading(false)
            return
          }
          userPositionLat = position.latitude
          userPositionLong = position.longitude
        }

        const response = await apiService.bars.barControllerFindAllBarsV1({
          page: 1,
          limit: 10,
          isNearToMe,
          recommended: false,
          liked,
          ...(liked && {
            userId: user?.id,
          }),
          userPositionLat,
          userPositionLong,
          ...(categoryIds?.length && { categories: categoryIds }),
        })

        // Adapter to match frontend Bar type
        // Backend response.data is technically Array<Record<string, any>> in generated types
        // We cast to unknown then to BarResDto[] to be safe and avoid lint errors
        const dtoList = getOffsetPageItems<BarResDto>(response)

        setBars(dtoList)
      } catch (error) {
        console.error("Failed to fetch bars:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchBars()
  }, [isNearToMe, getCurrentPosition, categoryIds?.join(",")])

  if (locationDenied) return null

  if (loading) {
    if (variant === "grid") {
      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
          </div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
            {[1, 2, 3].map(i => (
              <div
                key={`skeleton-${i}`}
                className="w-full h-[300px] bg-muted/20 animate-pulse rounded-xl"
              />
            ))}
          </div>
        </div>
      )
    }

    return (
      <HorizontalList title={title} onViewAll={handleViewAll}>
        {[1, 2, 3].map(i => (
          <div
            key={`skeleton-${i}`}
            className="min-w-[280px] w-[280px] h-[300px] bg-muted/20 animate-pulse rounded-xl"
          />
        ))}
      </HorizontalList>
    )
  }

  if (!bars.length) return null

  if (variant === "grid") {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
          <Button
            variant="ghost"
            size="sm"
            className="text-primary hover:text-primary/80 hover:bg-primary/10 -mr-2"
            onClick={handleViewAll}
          >
            Voir tout <ArrowRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
          {bars.map(bar => (
            <BarCard
              key={bar.id}
              bar={bar}
              onClick={() => navigate(`/bar/${bar.id}`)}
            />
          ))}
        </div>
      </div>
    )
  }

  return (
    <HorizontalList title={title} onViewAll={handleViewAll}>
      {bars.map(bar => (
        <div key={bar.id} className="min-w-[280px] w-[280px] snap-center">
          <BarCard bar={bar} onClick={() => navigate(`/bar/${bar.id}`)} />
        </div>
      ))}
    </HorizontalList>
  )
}
