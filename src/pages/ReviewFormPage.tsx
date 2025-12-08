import { useState, useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { ArrowLeft, Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import bars from "@/mocks/bars_mocks"
import { Bar } from "@/types/bar"

export default function ReviewFormPage() {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const [bar, setBar] = useState<Bar | null>(null)
    const [rating, setRating] = useState(0)
    const [comment, setComment] = useState("")
    const [hoveredRating, setHoveredRating] = useState(0)

    useEffect(() => {
        if (id) {
            const foundBar = bars.find(b => b.id === parseInt(id))
            setBar(foundBar || null)
        }
    }, [id])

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

    const handleSubmit = () => {
        if (rating === 0) return
        console.log("Review submitted:", { barId: bar.id, rating, comment })
        // Here we would typically send to API
        navigate(-1)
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
                        <h1 className="font-bold text-lg">Laisser un avis</h1>
                        <p className="text-xs text-muted-foreground">{bar.name}</p>
                    </div>
                </div>
            </div>

            <div className="p-5 max-w-md mx-auto space-y-8">
                <div className="space-y-4">
                    <div className="text-center space-y-2">
                        <Label className="text-base">Note globale</Label>
                        <div className="flex gap-3 justify-center py-2">
                            {[1, 2, 3, 4, 5].map((star) => (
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
                                                : "fill-muted text-muted"
                                        )}
                                    />
                                </button>
                            ))}
                        </div>
                        <p className="text-center text-sm text-muted-foreground min-h-[20px] font-medium">
                            {rating > 0 ? (
                                rating === 5 ? "Excellent !" :
                                    rating === 4 ? "Très bien" :
                                        rating === 3 ? "Bien" :
                                            rating === 2 ? "Moyen" : "Décevant"
                            ) : "Sélectionnez une note"}
                        </p>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="comment" className="text-base">Votre commentaire</Label>
                        <Textarea
                            id="comment"
                            placeholder="Dites-nous ce que vous avez aimé..."
                            className="min-h-[150px] resize-none text-base"
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                        />
                    </div>
                </div>

                <Button
                    className="w-full"
                    size="lg"
                    onClick={handleSubmit}
                    disabled={rating === 0}
                >
                    Publier l'avis
                </Button>
            </div>
        </div>
    )
}
