import { useNavigate, useParams } from "react-router-dom"
import { ArrowLeft, Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { useEffect, useState } from "react"
import { BarResDto } from "@/api/models/BarResDto"
import { RatingResDto } from "@/api/models/RatingResDto"
import { apiService } from "@/services/api"
import { Loader2 } from "lucide-react"

export default function ReviewsPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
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
          }), // Fetch more reviews for this page
        ])
        setBar(barData)
        setRatings(ratingsData.data as unknown as RatingResDto[])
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

  return (
    <div className="min-h-screen bg-background pb-8">
      {/* Header */}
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
        {/* Summary */}
        <div className="flex items-center gap-4 bg-secondary/20 p-4 rounded-xl">
          <div className="text-center">
            <span className="text-3xl font-bold block">{bar.rating}</span>
            <div className="flex gap-0.5 justify-center">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={cn(
                    "h-3 w-3",
                    i < Math.round(bar.rating || 0)
                      ? "fill-yellow-400 text-yellow-400"
                      : "fill-muted text-muted"
                  )}
                />
              ))}
            </div>
            <span className="text-xs text-muted-foreground mt-1 block">
              {ratings.length} avis
            </span>
          </div>
          <div className="flex-1 space-y-1">
            {/* Distribution bars could go here if we had that data */}
            <p className="text-sm text-muted-foreground">
              Découvrez ce que les autres pensent de ce lieu.
            </p>
          </div>
        </div>

        {/* Reviews List */}
        <div className="space-y-4">
          {ratings.length > 0 ? (
            ratings.map(review => (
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

                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={cn(
                          "h-3.5 w-3.5",
                          i < review.rating
                            ? "fill-yellow-400 text-yellow-400"
                            : "fill-muted text-muted"
                        )}
                      />
                    ))}
                  </div>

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
