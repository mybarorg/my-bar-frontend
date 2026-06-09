import { useState, useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { toast } from "sonner"
import { ApiError } from "@/api/core/ApiError"
import { ArrowLeft, Star, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { apiService } from "@/services/api"
import { BarResDto } from "@/api/models/BarResDto"
import { ApiErrorBody } from "@/types/error"
import { useIsMobile } from "@/hooks/use-mobile"

function getRatingLabel(rating: number): string {
  if (rating === 0) return "Sélectionnez une note"
  if (rating === 5) return "Excellent !"
  if (rating === 4) return "Très bien"
  if (rating === 3) return "Bien"
  if (rating === 2) return "Moyen"
  return "Décevant"
}

export default function ReviewFormPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const isMobile = useIsMobile()
  const [bar, setBar] = useState<BarResDto | null>(null)
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState("")
  const [hoveredRating, setHoveredRating] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoadingBar, setIsLoadingBar] = useState(false)

  useEffect(() => {
    const fetchBar = async () => {
      if (id) {
        setIsLoadingBar(true)
        try {
          const data = await apiService.bars.barControllerFindBarV1({ id })
          setBar(data)
        } catch (error) {
          console.error("Failed to fetch bar", error)
        } finally {
          setIsLoadingBar(false)
        }
      }
    }
    fetchBar()
  }, [id])

  const handleSubmit = async () => {
    if (rating === 0 || !id) return

    setIsSubmitting(true)
    try {
      await apiService.ratings.ratingControllerCreateV1({
        requestBody: {
          barId: id,
          rating,
          comment,
        },
      })
      navigate(-1)
    } catch (error) {
      console.error("Failed to submit review", error)
      if (error instanceof ApiError) {
        const body = error.body as ApiErrorBody
        toast.error(body?.message)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const starPicker = (
    <>
      <div className="text-center space-y-2">
        <Label className="text-base">Note globale</Label>
        <div className="flex gap-3 justify-center py-2">
          {[1, 2, 3, 4, 5].map(star => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoveredRating(star)}
              onMouseLeave={() => setHoveredRating(0)}
              className="focus:outline-none transition-transform hover:scale-110"
            >
              <Star
                className={cn(
                  "h-10 w-10 transition-colors",
                  star <= (hoveredRating || rating)
                    ? "fill-yellow-400 text-yellow-400"
                    : "fill-transparent stroke-muted-foreground/60"
                )}
              />
            </button>
          ))}
        </div>
        <p className="text-center text-sm text-muted-foreground min-h-[20px] font-medium">
          {getRatingLabel(rating)}
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="comment" className="text-base">
          Votre commentaire
        </Label>
        <Textarea
          id="comment"
          placeholder="Dites-nous ce que vous avez aimé..."
          className="min-h-[150px] resize-none text-base"
          value={comment}
          onChange={e => setComment(e.target.value)}
        />
      </div>
    </>
  )

  const submitButton = (
    <Button
      className="w-full"
      size="lg"
      onClick={handleSubmit}
      disabled={rating === 0 || isSubmitting}
    >
      {isSubmitting ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Publication...
        </>
      ) : (
        "Publier l'avis"
      )}
    </Button>
  )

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
              <h1 className="font-bold text-lg">Laisser un avis</h1>
              <p className="text-xs text-muted-foreground">
                {isLoadingBar ? "Chargement..." : bar?.name || "Bar"}
              </p>
            </div>
          </div>
        </div>

        <div className="p-5 max-w-md mx-auto space-y-8">
          {starPicker}
          {submitButton}
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 min-h-0 overflow-y-auto">
      <div className="max-w-lg mx-auto px-4 md:px-8 pt-10 pb-12 space-y-8">
        <div>
          <h1 className="text-2xl font-bold">Laisser un avis</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isLoadingBar ? "Chargement..." : bar?.name || "Bar"}
          </p>
        </div>
        {starPicker}
        {submitButton}
      </div>
    </div>
  )
}
