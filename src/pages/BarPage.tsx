import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"

import { PhoneService } from "@/services/phone"
import {
    Star,
    Share2,
    Phone,
    Globe,
    Navigation,
    ArrowLeft,
    Heart,
    Mail,
    ChevronRight,
    Loader2
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import {
    Carousel,
    CarouselContent,
    CarouselItem,
} from "@/components/ui/carousel"
import { apiService } from "@/services/api"
import { BarResDto } from "@/api/models/BarResDto"
import { RatingResDto } from "@/api/models/RatingResDto"
import { OffsetPaginatedDto } from "@/api/models/OffsetPaginatedDto"

export default function BarPage() {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const { isLoading: isAuthLoading } = useAuth()
    const [bar, setBar] = useState<BarResDto | null>(null)
    const [ratings, setRatings] = useState<RatingResDto[]>([])
    const [averageRating, setAverageRating] = useState<number>(0)
    const [isLoading, setIsLoading] = useState(true)
    const [isFavorite, setIsFavorite] = useState(false)

    useEffect(() => {
        const fetchBarData = async () => {
            if (!id) return

            setIsLoading(true)
            try {
                // Fetch Bar Details
                const barData = await apiService.getBar(id)
                setBar(barData)

                // Fetch Ratings
                const ratingsResponse: OffsetPaginatedDto = await apiService.getBarRatings(id, 1, 5)

                // Use type assertion to handle the generated type which might be loose
                // In generated/core/AxiosHttRequest, result usually matches schema. 
                // However, user specifically asked to use types from /api and NO ANY.
                // Assuming ratingsResponse.data matches RatingResDto[] based on typical usage

                // Need to carefully check OffsetPaginatedDto structure.
                // It is { data: Array<Record<string, any>>; pagination: ... }
                // So strictly speaking, it IS Record<string,any>[]. 
                // We must cast it to RatingResDto[] to use it safely in TS without errors, but user said "no any".
                // We can use 'unknown' as intermediate cast.
                const fetchedRatings = ratingsResponse.data as unknown as RatingResDto[]
                setRatings(fetchedRatings)

                if (fetchedRatings.length > 0) {
                    const avg = fetchedRatings.reduce((acc, curr) => acc + curr.rating, 0) / fetchedRatings.length
                    setAverageRating(Number(avg.toFixed(1)))
                } else {
                    setAverageRating(0)
                }

            } catch (error) {
                console.error("Failed to load bar data", error)
            } finally {
                setIsLoading(false)
            }
        }

        fetchBarData()
    }, [id])

    if (isAuthLoading || isLoading) {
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

    const handleCall = async () => {
        if (bar.phone) {
            try {
                await PhoneService.callNumber(bar.phone)
            } catch (error) {
                console.error(error)
            }
        }
    }

    const handleShare = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: bar.name,
                    text: `Découvrez ${bar.name} sur MyBar`,
                    url: window.location.href,
                })
            } catch (error) {
                console.error(error)
            }
        }
    }

    // Mocks/Defaults for missing fields in BarResDto
    const bgImage = bar.favoritePicture || "https://images.unsplash.com/photo-1514933651103-005eec06c04b?q=80&w=1974&auto=format&fit=crop"
    const isOpen = true // Mocked
    const hours: { [key: string]: string } = { "Lundi": "18h - 00h" } // Mocked
    const gallery = [bar.favoritePicture].filter(Boolean) as string[] // Mocked gallery from favorite

    // Tags are missing in DTO, using static fallback
    const tags = ["Cocktails", "Ambiance"]

    return (
        <div className="min-h-screen bg-background pb-24 safe-area-pb">
            {/* Header Image */}
            <div className="relative h-72 w-full">
                <img
                    src={bgImage}
                    alt={bar.name}
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-transparent" />

                {/* Top Navigation */}
                <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-10 safe-area-pt">
                    <Button
                        variant="secondary"
                        size="icon"
                        className="rounded-full bg-background/20 backdrop-blur-md hover:bg-background/40 text-white border-none"
                        onClick={() => navigate(-1)}
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <Button
                        variant="secondary"
                        size="icon"
                        className="rounded-full bg-background/20 backdrop-blur-md hover:bg-background/40 text-white border-none"
                        onClick={() => setIsFavorite(!isFavorite)}
                    >
                        <Heart className={cn("h-5 w-5", isFavorite && "fill-red-500 text-red-500")} />
                    </Button>
                </div>
            </div>

            <div className="px-5 mt-4 relative z-10 space-y-6">
                {/* Title Section */}
                <div>
                    <h1 className="text-3xl font-bold mb-2">{bar.name}</h1>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-medium text-foreground">{averageRating || 'N/A'}</span>
                        <span>({ratings.length} avis)</span>
                        <span>•</span>
                        <span className="truncate">{bar.address}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {tags.map((tag) => (
                            <Badge key={tag} variant="secondary" className="bg-secondary/50">
                                {tag}
                            </Badge>
                        ))}
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-between gap-4 overflow-x-auto pb-2 scrollbar-hide">
                    {[
                        { icon: Navigation, label: "S'y rendre", onClick: () => { } },
                        { icon: Globe, label: "Carte", onClick: () => { } }, // Using Globe as placeholder
                        { icon: Phone, label: "Appeler", onClick: handleCall, disabled: !bar.phone },
                        { icon: Share2, label: "Partager", onClick: handleShare },
                    ].map((action, idx) => (
                        <button
                            key={idx}
                            onClick={action.onClick}
                            disabled={action.disabled}
                            className="flex flex-col items-center gap-2 min-w-[70px]"
                        >
                            <div className={cn(
                                "h-14 w-14 rounded-2xl flex items-center justify-center border transition-colors",
                                action.disabled
                                    ? "bg-muted text-muted-foreground cursor-not-allowed"
                                    : "bg-background hover:bg-secondary/50 border-input"
                            )}>
                                <action.icon className="h-6 w-6" />
                            </div>
                            <span className="text-xs font-medium">{action.label}</span>
                        </button>
                    ))}
                </div>

                {/* Hours */}
                <Card className="border-none shadow-sm bg-secondary/20">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-semibold">Horaires</h3>
                            <span className={cn(
                                "text-sm font-medium",
                                isOpen ? "text-green-500" : "text-red-500"
                            )}>
                                {isOpen ? "Ouvert" : "Fermé"}
                            </span>
                        </div>
                        <div className="space-y-2 text-sm">
                            {hours ? (
                                Object.entries(hours).map(([days, hours]) => (
                                    <div key={days} className="flex justify-between text-muted-foreground">
                                        <span>{days}</span>
                                        <span>{hours}</span>
                                    </div>
                                ))
                            ) : (
                                <p className="text-muted-foreground">Horaires non disponibles</p>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* About - missing in DTO */}
                <div className="space-y-2">
                    <h3 className="font-bold text-lg">À propos</h3>
                    <p className="text-muted-foreground leading-relaxed">
                        {"Aucune description disponible."}
                    </p>
                </div>

                {/* Events - placeholder */}
                <div className="space-y-3">
                    <h3 className="font-bold text-lg">Événements</h3>
                    <Card className="overflow-hidden border-none shadow-sm bg-secondary/20">
                        <div className="flex">
                            <div className="w-20 bg-background/50 flex flex-col items-center justify-center p-2 border-r border-border/50">
                                <span className="text-xs font-medium text-muted-foreground">Ven</span>
                                <span className="text-xl font-bold">28</span>
                            </div>
                            <div className="p-3 flex-1 flex items-center justify-between">
                                <div>
                                    <h4 className="font-semibold">Soirée Halloween</h4>
                                    <p className="text-sm text-muted-foreground">20h - 23h</p>
                                </div>
                                <Button variant="ghost" size="icon">
                                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                                </Button>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Gallery */}
                {gallery.length > 0 && (
                    <div className="space-y-3">
                        <h3 className="font-bold text-lg">Galerie</h3>
                        <div className="flex gap-3 overflow-x-auto pb-4 -mx-5 px-5 scrollbar-hide">
                            {gallery.map((img, idx) => (
                                <img
                                    key={idx}
                                    src={img}
                                    alt={`Gallery ${idx + 1}`}
                                    className="h-32 w-48 object-cover rounded-lg flex-shrink-0"
                                />
                            ))}
                        </div>
                    </div>
                )}

                {/* Reviews */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h3 className="font-bold text-lg">Avis</h3>
                        <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary" onClick={() => navigate(`/bar/${bar.id}/reviews`)}>
                            Voir tout <ChevronRight className="ml-1 h-4 w-4" />
                        </Button>
                    </div>

                    {ratings.length > 0 ? (
                        <Carousel
                            opts={{
                                align: "start",
                                loop: false,
                            }}
                            className="w-full"
                        >
                            <CarouselContent className="-ml-4">
                                {ratings.map((review) => (
                                    <CarouselItem key={review.id} className="pl-4 basis-[85%] sm:basis-[70%]">
                                        <Card className="border border-border shadow-sm bg-card h-full">
                                            <CardContent className="p-4 space-y-2">
                                                <div className="flex items-center justify-between">
                                                    {/* review.user is UserResDto */}
                                                    <span className="font-bold text-foreground">{review.user?.username || "Utilisateur"}</span>
                                                    <div className="flex items-center gap-1">
                                                        <span className="text-sm text-muted-foreground">{review.rating}/5</span>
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
                                                    </div>
                                                </div>
                                                <p className="text-sm text-muted-foreground italic leading-relaxed">
                                                    “{review.comment}”
                                                </p>
                                            </CardContent>
                                        </Card>
                                    </CarouselItem>
                                ))}
                            </CarouselContent>
                        </Carousel>
                    ) : (
                        <p className="text-muted-foreground text-sm">Aucun avis pour le moment.</p>
                    )}

                    <Button className="w-full font-semibold" size="lg" onClick={() => navigate(`/bar/${bar.id}/review/new`)}>
                        Laisser un avis
                    </Button>
                </div>

                {/* Contact */}
                <div className="space-y-4 pt-4 border-t">
                    <h3 className="font-bold text-lg">Coordonnées</h3>
                    <div className="space-y-3">
                        {bar.phone && (
                            <div className="flex items-center gap-3 text-muted-foreground">
                                <Phone className="h-5 w-5" />
                                <span>{bar.phone}</span>
                            </div>
                        )}
                        {bar.email && (
                            <div className="flex items-center gap-3 text-muted-foreground">
                                <Mail className="h-5 w-5" />
                                <span>{bar.email}</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
