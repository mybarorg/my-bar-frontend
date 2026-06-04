import { useState, useEffect } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { ArrowLeft, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { BarCard } from "@/components/BarCard"
import { apiService } from "@/services/api"
import type { BarResDto } from "@/api/models/BarResDto"
import { useAuth } from "@/hooks/useAuth"
import { useIsMobile } from "@/hooks/use-mobile"

export default function BarsPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const liked = searchParams.get("liked") === "true"
  const recommended = searchParams.get("recommended") === "true"
  const isMobile = useIsMobile()

  const [bars, setBars] = useState<BarResDto[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const { user } = useAuth()

  const fetchBars = async (pageNum: number, isLoadMore = false) => {
    if (isLoadMore === false) setLoading(true)
    else setLoadingMore(true)

    try {
      const response = await apiService.bars.barControllerFindAllBarsV1({
        page: pageNum,
        limit: 15,
        isNearToMe: false,
        recommended: recommended,
        liked: liked,
        ...(liked && {
          userId: user?.id,
        }),
      })

      const newBars = response.data as BarResDto[]

      if (isLoadMore) {
        setBars(prev => [...prev, ...newBars])
      } else {
        setBars(newBars)
      }

      setHasMore(newBars.length === 15)
    } catch (error) {
      console.error("Failed to fetch bars:", error)
    } finally {
      if (isLoadMore === false) setLoading(false)
      else setLoadingMore(false)
    }
  }

  useEffect(() => {
    setPage(1)
    fetchBars(1)
  }, [liked, recommended])

  const handleLoadMore = () => {
    if (!loadingMore && hasMore) {
      const nextPage = page + 1
      setPage(nextPage)
      fetchBars(nextPage, true)
    }
  }

  const getTitle = () => {
    if (liked) return "Vos bars favoris"
    if (recommended) return "Recommandés pour vous"
    return "Liste des bars"
  }

  if (loading) {
    return (
      <div className="flex justify-center py-10">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (bars.length === 0) {
    return (
      <div className="text-center py-10 text-muted-foreground">
        Aucun bar trouvé.
      </div>
    )
  }

  if (isMobile) {
    return (
      <div className="min-h-screen bg-background px-4 md:px-8 pb-24">
        <div className="sticky top-0 z-20 bg-background/80 backdrop-blur-md border-b p-4">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate(-1)}
              className="shrink-0 -ml-2"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-bold">{getTitle()}</h1>
          </div>
        </div>
        <div className="p-4 safe-area-pb">
          {bars.map(bar => (
            <div key={bar.id} className="mb-4 last:mb-0">
              <BarCard bar={bar} onClick={() => navigate(`/bar/${bar.id}`)} />
            </div>
          ))}
          {hasMore && (
            <div className="flex justify-center pt-4">
              <Button
                variant="outline"
                onClick={handleLoadMore}
                disabled={loadingMore}
              >
                {loadingMore ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />{" "}
                    Chargement...
                  </>
                ) : (
                  "Voir plus"
                )}
              </Button>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 min-h-0 overflow-y-auto">
      <div className="px-4 md:px-8 pt-8 pb-12 space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">{getTitle()}</h1>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
          {bars.map(bar => (
            <BarCard
              key={bar.id}
              bar={bar}
              onClick={() => navigate(`/bar/${bar.id}`)}
            />
          ))}
        </div>
        {hasMore && (
          <div className="flex justify-center pt-4">
            <Button
              variant="outline"
              onClick={handleLoadMore}
              disabled={loadingMore}
            >
              {loadingMore ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />{" "}
                  Chargement...
                </>
              ) : (
                "Voir plus"
              )}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
