import { useNavigate, useParams } from "react-router-dom"
import { ArrowLeft, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useEffect, useState } from "react"
import type { BarResDto } from "@/api/models/BarResDto"
import type { RatingResDto } from "@/api/models/RatingResDto"
import { apiService } from "@/services/api"
import { getOffsetPageItems } from "@/lib/pagination"
import { ReviewStarRating, StarRating } from "@/components/StarRating"
import { useIsMobile } from "@/hooks/use-mobile"

export default function ReviewsPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const isMobile = useIsMobile()
  const [bar, setBar] = useState<BarResDto | null>(null)
  const [ratings, setRatings] = useState<RatingResDto[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return
      setIsLoading(true)
      try {
        const [barData, ratingsData] = await Promise.all([
          apiService.bars.barControllerFindBarV1({ id }),
          apiService.ratings.ratingControllerFindBarRatingsV1({
            barId: id,
            page: 1,
            limit: 50,
          }),
        ])
        setBar(barData)
        setRatings(getOffsetPageItems<RatingResDto>(ratingsData))
      } catch (error) {
        console.error("Failed to load reviews data", error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchData()
  }, [id])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    )
  }

  if (!bar) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center p-8">
          <h2 className="text-xl font-semibold mb-2">Bar introuvable</h2>
          <Button onClick={() => navigate(-1)}>Retour</Button>
        </div>
      </div>
    )
  }

  if (isMobile) {
    return (
      <div className="min-h-screen bg-background pb-8">
        <div className="sticky top-0 z-20 bg-background/80 backdrop-blur-md border-b">
          <div className="flex items-center p-4 gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate(-1)}
              className="-ml-2"
            >
              <ArrowLeft className="h-6 w-6" />
            </Button>
            <div>
              <h1 className="font-bold text-lg">Avis</h1>
              <p className="text-xs text-muted-foreground">{bar.name}</p>
            </div>
          </div>
        </div>

        <div className="p-5 space-y-6">
          <div className="flex items-center gap-4 bg-secondary/20 p-4 rounded-xl">
            <div className="text-center">
              <span className="text-3xl font-bold block">{bar.rating}</span>
              <StarRating rating={bar.rating || 0} className="justify-center" />
              <span className="text-xs text-muted-foreground mt-1 block">
                {ratings.length} avis
              </span>
            </div>
            <div className="flex-1 space-y-1">
              <p className="text-sm text-muted-foreground">
                Découvrez ce que les autres pensent de ce lieu.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {ratings.length > 0 ? (
              ratings.map(review => (
                <Card key={review.id} className="border-none shadow-sm bg-card">
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                          {(review.user?.username || "A")
                            .charAt(0)
                            .toUpperCase()}
                        </div>
                        <span className="font-semibold text-sm">
                          {review.user?.username || "Anonyme"}
                        </span>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <ReviewStarRating rating={review.rating} />
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {review.comment}
                    </p>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="text-center py-10 text-muted-foreground">
                <p>Aucun avis pour le moment.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 min-h-0 overflow-y-auto">
      <div className="max-w-7xl mx-auto px-4 md:px-8 pt-6 pb-12 space-y-8">
        <div>
          <h1 className="text-2xl font-bold">Avis</h1>
          <p className="text-sm text-muted-foreground mt-1">{bar.name}</p>
        </div>

        <div className="flex items-center gap-4 bg-secondary/20 p-6 rounded-xl">
          <div className="text-center">
            <span className="text-4xl font-bold block">{bar.rating}</span>
            <StarRating
              rating={bar.rating || 0}
              className="justify-center mt-1"
            />
            <span className="text-xs text-muted-foreground mt-1 block">
              {ratings.length} avis
            </span>
          </div>
          <div className="flex-1">
            <p className="text-sm text-muted-foreground">
              Découvrez ce que les autres pensent de ce lieu.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-4">
          {ratings.map(review => (
            <Card key={review.id} className="border-none shadow-sm bg-card">
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                      {(review.user?.username || "A").charAt(0).toUpperCase()}
                    </div>
                    <span className="font-semibold text-sm">
                      {review.user?.username || "Anonyme"}
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <ReviewStarRating rating={review.rating} />
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {review.comment}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Button
          className="w-full font-semibold"
          size="lg"
          onClick={() => navigate(`/bar/${bar.id}/review/new`)}
        >
          Laisser un avis
        </Button>
      </div>
    </div>
  )
}
