import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"
import { useIsMobile } from "@/hooks/use-mobile"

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
  Loader2,
  Beer,
  Clock,
  Coffee,
  X,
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
import type { BarResDto } from "@/api/models/BarResDto"
import type { RatingResDto } from "@/api/models/RatingResDto"
import type { ScheduleResDto } from "@/api/models/ScheduleResDto"
import type { OffsetPaginatedDto } from "@/api/models/OffsetPaginatedDto"
import { toast } from "sonner"
import { writeToClipboard } from "@/lib/clipboard"
import { getOffsetPageItems } from "@/lib/pagination"
import { ReviewStarRating } from "@/components/StarRating"
import { EventsHorizontalList } from "@/components/home/EventsHorizontalList"

const DAYS = [
  { day: 1, label: "Lundi", short: "Lun" },
  { day: 2, label: "Mardi", short: "Mar" },
  { day: 3, label: "Mercredi", short: "Mer" },
  { day: 4, label: "Jeudi", short: "Jeu" },
  { day: 5, label: "Vendredi", short: "Ven" },
  { day: 6, label: "Samedi", short: "Sam" },
  { day: 0, label: "Dimanche", short: "Dim" },
]

function formatTime(time: string | undefined | null): string {
  if (!time) return ""
  return time.slice(0, 5)
}

export default function BarPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { isLoading: isAuthLoading, isAuthenticated } = useAuth()
  const isMobile = useIsMobile()
  const [bar, setBar] = useState<BarResDto | null>(null)
  const [ratings, setRatings] = useState<RatingResDto[]>([])
  const [averageRating, setAverageRating] = useState<number>(0)
  const [gallery, setGallery] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isLiked, setIsLiked] = useState(false)
  const [schedules, setSchedules] = useState<ScheduleResDto[]>([])
  const [selectedImage, setSelectedImage] = useState<string | null>(null)

  useEffect(() => {
    const fetchBarData = async () => {
      if (!id) return

      setIsLoading(true)
      try {
        // Fetch Bar Details
        const barData = await apiService.bars.barControllerFindBarV1({ id })
        setBar(barData)

        // Fetch isLiked status separately if authenticated
        if (isAuthenticated) {
          try {
            const likesRes =
              await apiService.barLikes.barLikeControllerFindMyLikesV1({
                limit: 50,
                page: 1,
              })
            const likes = getOffsetPageItems<{ id: string; barId: string }>(
              likesRes
            )
            const liked = likes.some(l => l.barId === id)
            setIsLiked(liked)
          } catch (err) {
            console.error("Failed to fetch initial like status", err)
          }
        }

        // Fetch Ratings
        const ratingsResponse: OffsetPaginatedDto =
          await apiService.ratings.ratingControllerFindBarRatingsV1({
            barId: id,
            page: 1,
            limit: 5,
          })

        const fetchedRatings = getOffsetPageItems<RatingResDto>(ratingsResponse)
        setRatings(fetchedRatings)

        // Fetch Schedules
        try {
          const schedulesRes =
            await apiService.schedules.scheduleControllerFindAllV1({
              barId: id,
              limit: 100,
              page: 1,
            })
          setSchedules(getOffsetPageItems<ScheduleResDto>(schedulesRes))
        } catch {
          // silently ignore if schedules fail
        }

        // Fetch Gallery
        try {
          const attachments =
            await apiService.attachments.attachmentControllerFindByObject({
              objectTypeName: "bar",
              objectId: id,
            })
          if (Array.isArray(attachments)) {
            const images = attachments.map(a => a.publicUrl).filter(Boolean)
            setGallery(images)
          }
        } catch (err) {
          console.error("Failed to load gallery", err)
          if (barData.favoritePicture) {
            setGallery([barData.favoritePicture])
          }
        }

        if (fetchedRatings.length > 0) {
          const avg =
            fetchedRatings.reduce((acc, curr) => acc + curr.rating, 0) /
            fetchedRatings.length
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
    } else {
      toast.error("Le bar n'a pas de numéro de téléphone")
    }
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: bar.name,
          text: `Découvrez ${bar.name} sur MyBar`,
          url: globalThis.location.href,
        })
      } catch (error) {
        console.error(error)
      }
    } else {
      await writeToClipboard(globalThis.location.href)
    }
  }

  const handleToggleLike = async () => {
    if (!id) return

    try {
      const response = await apiService.barLikes.barLikeControllerToggleV1({
        barId: id,
      })
      setIsLiked(response.liked)
      if (response.liked) {
        toast.success("Bar ajouté à vos favoris")
      } else {
        toast.info("Bar retiré de vos favoris")
      }
    } catch (error) {
      console.error("Failed to toggle like", error)
      toast.error("Une erreur est survenue lors de l'ajout aux favoris")
    }
  }

  const handleNavigation = () => {
    if (bar.latitude && bar.longitude) {
      globalThis.open(
        `https://www.google.com/maps/dir/?api=1&destination=${bar.latitude},${bar.longitude}`,
        "_blank"
      )
    } else if (bar.address) {
      globalThis.open(
        `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(bar.address)}`,
        "_blank"
      )
    } else {
      toast.error("L'adresse du bar n'est pas disponible")
    }
  }

  const bgImage = bar.favoritePicture
  const isOpen = bar.is_open
  const todayIndex = new Date().getDay() // 0=Sun, 1=Mon...

  // Tags are missing in DTO, using static fallback
  const tags = bar?.favorites

  const actions = [
    { icon: Navigation, label: "S'y rendre", onClick: handleNavigation },
    {
      icon: Globe,
      label: "Carte",
      onClick: () => {
        navigate(`/map/${bar.id}`)
      },
    }, // Using Globe as placeholder
    {
      icon: Phone,
      label: "Appeler",
      onClick: handleCall,
      disabled: !bar.phone,
    },
    { icon: Share2, label: "Partager", onClick: handleShare },
  ]

  if (isMobile) {
    return (
      // MOBILE LAYOUT — unchanged
      <div className="min-h-screen bg-background pb-28">
        {/* Header Image */}
        <div className="relative h-72 w-full">
          {bgImage ? (
            <img
              src={bgImage}
              alt={bar.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-muted">
              <Beer className="h-10 w-10 text-muted-foreground/20" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-transparent" />

          {/* Top Navigation */}
          <div className="absolute top-5 left-0 right-0 p-4 flex justify-between items-center z-10 safe-area-pt">
            <Button
              variant="secondary"
              size="icon"
              className="rounded-full bg-background/20 backdrop-blur-md hover:bg-background/40 text-white border-none"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            {isAuthenticated && (
              <Button
                variant="secondary"
                size="icon"
                className="rounded-full bg-background/20 backdrop-blur-md hover:bg-background/40 text-white border-none"
                onClick={handleToggleLike}
              >
                <Heart
                  className={cn(
                    "h-5 w-5",
                    isLiked && "fill-red-500 text-red-500"
                  )}
                />
              </Button>
            )}
          </div>
        </div>

        <div className="px-5 mt-4 relative z-10 space-y-6">
          {/* Title Section */}
          <div>
            <h1 className="text-3xl font-bold mb-2">{bar.name}</h1>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span className="font-medium text-foreground">
                {averageRating || "N/A"}
              </span>
              <span
                className="underline cursor-pointer hover:text-foreground transition-colors"
                onClick={() => navigate(`/bar/${bar.id}/reviews`)}
              >
                ({ratings.length} avis)
              </span>
              <span>•</span>
              <span className="truncate">
                {bar.address}, {bar.city}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {tags.map(tag => (
                <Badge
                  key={tag}
                  variant="secondary"
                  className="bg-secondary/50"
                >
                  {tag}
                </Badge>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-between gap-4 overflow-x-auto pb-2 scrollbar-hide">
            {actions.map(action => (
              <button
                key={action.label}
                onClick={action.onClick}
                disabled={action.disabled}
                className="flex flex-col items-center gap-2 min-w-[70px]"
              >
                <div
                  className={cn(
                    "h-14 w-14 rounded-2xl flex items-center justify-center border transition-colors",
                    action.disabled
                      ? "bg-muted text-muted-foreground cursor-not-allowed"
                      : "bg-background hover:bg-secondary/50 border-input"
                  )}
                >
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
                <h2 className="font-semibold">Horaires</h2>
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "text-xs font-semibold px-4 py-2 rounded-full",
                      isOpen
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-600"
                    )}
                  >
                    {isOpen ? "Ouvert" : "Fermé"}
                  </span>
                  {bar.is_happy_hour && (
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 flex items-center gap-1">
                      <Coffee className="h-3 w-3" />
                      Happy Hour
                    </span>
                  )}
                </div>
              </div>

              {schedules.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Horaires non renseignés
                </p>
              ) : (
                <div className="space-y-1">
                  {DAYS.map(({ day, label }) => {
                    const daySchedules = schedules.filter(s => s.day === day)
                    const isToday = day === todayIndex

                    return (
                      <div
                        key={day}
                        className={cn(
                          "flex items-start justify-between gap-2 rounded-lg px-2 py-1.5 text-sm",
                          isToday && "bg-primary/8 font-medium"
                        )}
                      >
                        <span
                          className={cn(
                            "w-24 shrink-0",
                            isToday
                              ? "text-foreground font-semibold"
                              : "text-muted-foreground"
                          )}
                        >
                          {label}
                          {isToday && (
                            <span className="ml-1.5 text-[10px] font-medium text-primary">
                              • auj.
                            </span>
                          )}
                        </span>

                        {daySchedules.length === 0 ? (
                          <span className="text-muted-foreground italic text-xs">
                            Fermé
                          </span>
                        ) : (
                          <div className="flex flex-col items-end gap-1">
                            {daySchedules.map(s => (
                              <div
                                key={s.id}
                                className="flex flex-col items-end gap-0.5"
                              >
                                <span
                                  className={cn(
                                    "flex items-center gap-1",
                                    isToday
                                      ? "text-foreground"
                                      : "text-muted-foreground"
                                  )}
                                >
                                  <Clock className="h-3 w-3 shrink-0" />
                                  {formatTime(s.start_hour)} –{" "}
                                  {formatTime(s.end_hour)}
                                </span>
                                {s.happy_hour_start && s.happy_hour_end && (
                                  <span className="flex items-center gap-1 text-xs text-amber-600">
                                    <Coffee className="h-3 w-3 shrink-0" />
                                    HH {formatTime(s.happy_hour_start)} –{" "}
                                    {formatTime(s.happy_hour_end)}
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* About - missing in DTO */}
          <div className="space-y-2">
            <h2 className="font-bold text-lg">À propos</h2>
            <p className="text-muted-foreground leading-relaxed">
              {"Aucune description disponible."}
            </p>
          </div>

          {/* Bar Menu Nav Button */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-lg">La Carte</h2>
            </div>
            <button
              className="w-full text-left border-none p-0 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-xl"
              onClick={() => navigate(`/bar/${bar.id}/menu`)}
            >
              <Card className="border-none shadow-sm bg-secondary/20 cursor-pointer hover:bg-secondary/30 transition-colors">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Beer className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold">Voir la carte du bar</h3>
                      <p className="text-sm text-muted-foreground">
                        Boissons, Cocktails, Snacks...
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </CardContent>
              </Card>
            </button>
          </div>

          {/* Events */}
          <EventsHorizontalList
            title="Événements"
            barId={id}
            isNearToMe={false}
            isSoon={false}
            limit={3}
            onViewAll={() => navigate(`/bar/${bar.id}/events`)}
          />

          {/* Gallery */}
          {gallery.length > 0 && (
            <div className="space-y-3">
              <h2 className="font-bold text-lg">Galerie</h2>
              <div className="flex gap-3 overflow-x-auto pb-4 -mx-5 px-5 scrollbar-hide">
                {gallery.map(img => (
                  <button
                    key={img}
                    className="h-32 w-48 overflow-hidden rounded-lg flex-shrink-0 cursor-pointer hover:opacity-90 transition-opacity focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                    onClick={() => setSelectedImage(img)}
                  >
                    <img
                      src={img}
                      alt={bar.name}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Reviews */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-lg">Avis</h2>
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-primary"
                onClick={() => navigate(`/bar/${bar.id}/reviews`)}
              >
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
                  {ratings.map(review => (
                    <CarouselItem
                      key={review.id}
                      className="pl-4 basis-[85%] sm:basis-[70%]"
                    >
                      <Card className="border border-border shadow-sm bg-card h-full">
                        <CardContent className="p-4 space-y-2">
                          <div className="flex items-center justify-between">
                            {/* review.user is UserResDto */}
                            <span className="font-bold text-foreground">
                              {review.user?.username || "Utilisateur"}
                            </span>
                            <div className="flex items-center gap-1">
                              <span className="text-sm text-muted-foreground">
                                {review.rating}/5
                              </span>
                              <ReviewStarRating rating={review.rating} />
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
              <p className="text-muted-foreground text-sm">
                Aucun avis pour le moment.
              </p>
            )}

            <Button
              className="w-full font-semibold"
              size="lg"
              onClick={() => navigate(`/bar/${bar.id}/review/new`)}
            >
              Laisser un avis
            </Button>
          </div>

          {/* Contact */}
          <div className="space-y-4 pt-4 border-t">
            <h2 className="font-bold text-lg">Coordonnées</h2>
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

        {/* Image Modal for Fullscreen View */}
        {selectedImage && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 animate-in fade-in duration-200">
            <button
              className="absolute inset-0 w-full h-full bg-transparent border-none cursor-default"
              onClick={() => setSelectedImage(null)}
              aria-label="Fermer la vue"
            />
            <div className="relative w-full h-full flex flex-col items-center justify-center pointer-events-none">
              <button
                className="absolute top-4 right-4 text-white bg-white/10 p-2 rounded-full hover:bg-white/20 z-50 transition-colors backdrop-blur-md pointer-events-auto"
                onClick={e => {
                  e.stopPropagation()
                  setSelectedImage(null)
                }}
              >
                <X className="h-6 w-6" />
              </button>
              <div className="w-full h-full flex items-center pointer-events-auto">
                <Carousel
                  opts={{
                    align: "center",
                    startIndex: Math.max(0, gallery.indexOf(selectedImage)),
                    loop: gallery.length > 1,
                  }}
                  className="w-full h-full flex items-center"
                  onClick={e => e.stopPropagation()}
                >
                  <CarouselContent>
                    {gallery.map((img, idx) => (
                      <CarouselItem
                        key={img}
                        className="flex items-center justify-center h-[100dvh]"
                      >
                        <img
                          src={img}
                          alt={`Vue détaillée ${idx + 1}`}
                          className="max-w-full max-h-[85dvh] object-contain"
                        />
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                </Carousel>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  // DESKTOP LAYOUT
  return (
    <div className="flex-1 min-h-0 overflow-y-auto">
      <div className="max-w-7xl mx-auto px-4 md:px-8 pt-6 pb-12 space-y-8">
        {/* Hero Image */}
        <div className="relative h-[350px] w-full rounded-xl overflow-hidden">
          {bgImage ? (
            <img
              src={bgImage}
              alt={bar.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-muted">
              <Beer className="h-10 w-10 text-muted-foreground/20" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/20" />

          {/* Top overlay buttons */}
          <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10">
            <Button
              variant="secondary"
              size="icon"
              className="rounded-full bg-background/20 backdrop-blur-md hover:bg-background/40 text-white border-none"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            {isAuthenticated && (
              <Button
                variant="secondary"
                size="icon"
                className="rounded-full bg-background/20 backdrop-blur-md hover:bg-background/40 text-white border-none"
                onClick={handleToggleLike}
              >
                <Heart
                  className={cn(
                    "h-5 w-5",
                    isLiked && "fill-red-500 text-red-500"
                  )}
                />
              </Button>
            )}
          </div>
        </div>

        {/* Two-column grid */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8">
          {/* Left column */}
          <div className="space-y-6 min-w-0">
            {/* Title */}
            <div>
              <h1 className="text-3xl font-bold mb-2">{bar.name}</h1>
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span className="font-medium text-foreground">
                  {averageRating || "N/A"}
                </span>
                <span
                  className="underline cursor-pointer hover:text-foreground transition-colors"
                  onClick={() => navigate(`/bar/${bar.id}/reviews`)}
                >
                  ({ratings.length} avis)
                </span>
                <span>•</span>
                <span className="truncate">
                  {bar.address}, {bar.city}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {tags.map(tag => (
                  <Badge
                    key={tag}
                    variant="secondary"
                    className="bg-secondary/50"
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Hours */}
            <Card className="border-none shadow-sm bg-secondary/20">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold">Horaires</h2>
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "text-xs font-semibold px-4 py-2 rounded-full",
                        isOpen
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-600"
                      )}
                    >
                      {isOpen ? "Ouvert" : "Fermé"}
                    </span>
                    {bar.is_happy_hour && (
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 flex items-center gap-1">
                        <Coffee className="h-3 w-3" />
                        Happy Hour
                      </span>
                    )}
                  </div>
                </div>

                {schedules.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Horaires non renseignés
                  </p>
                ) : (
                  <div className="space-y-1">
                    {DAYS.map(({ day, label }) => {
                      const daySchedules = schedules.filter(s => s.day === day)
                      const isToday = day === todayIndex

                      return (
                        <div
                          key={day}
                          className={cn(
                            "flex items-start justify-between gap-2 rounded-lg px-2 py-1.5 text-sm",
                            isToday && "bg-primary/8 font-medium"
                          )}
                        >
                          <span
                            className={cn(
                              "w-24 shrink-0",
                              isToday
                                ? "text-foreground font-semibold"
                                : "text-muted-foreground"
                            )}
                          >
                            {label}
                            {isToday && (
                              <span className="ml-1.5 text-[10px] font-medium text-primary">
                                • auj.
                              </span>
                            )}
                          </span>

                          {daySchedules.length === 0 ? (
                            <span className="text-muted-foreground italic text-xs">
                              Fermé
                            </span>
                          ) : (
                            <div className="flex flex-col items-end gap-1">
                              {daySchedules.map(s => (
                                <div
                                  key={s.id}
                                  className="flex flex-col items-end gap-0.5"
                                >
                                  <span
                                    className={cn(
                                      "flex items-center gap-1",
                                      isToday
                                        ? "text-foreground"
                                        : "text-muted-foreground"
                                    )}
                                  >
                                    <Clock className="h-3 w-3 shrink-0" />
                                    {formatTime(s.start_hour)} –{" "}
                                    {formatTime(s.end_hour)}
                                  </span>
                                  {s.happy_hour_start && s.happy_hour_end && (
                                    <span className="flex items-center gap-1 text-xs text-amber-600">
                                      <Coffee className="h-3 w-3 shrink-0" />
                                      HH {formatTime(s.happy_hour_start)} –{" "}
                                      {formatTime(s.happy_hour_end)}
                                    </span>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* About */}
            <div className="space-y-2">
              <h2 className="font-bold text-lg">À propos</h2>
              <p className="text-muted-foreground leading-relaxed">
                {"Aucune description disponible."}
              </p>
            </div>

            {/* Events */}
            <EventsHorizontalList
              title="Événements"
              barId={id}
              isNearToMe={false}
              isSoon={false}
              limit={3}
              variant="grid"
              onViewAll={() => navigate(`/bar/${bar.id}/events`)}
            />
          </div>

          {/* Right column */}
          <div className="space-y-6">
            {/* Actions */}
            <Card className="border-none shadow-sm bg-secondary/20">
              <CardContent className="p-4 space-y-2">
                {actions.map(action => (
                  <Button
                    key={action.label}
                    variant="ghost"
                    className="w-full justify-start gap-3 h-11 rounded-xl"
                    onClick={action.onClick}
                    disabled={action.disabled}
                  >
                    <action.icon className="h-5 w-5" />
                    <span>{action.label}</span>
                  </Button>
                ))}
              </CardContent>
            </Card>

            {/* Contact */}
            <div className="space-y-3">
              <h3 className="font-semibold">Contact</h3>
              <div className="space-y-2 text-sm text-muted-foreground">
                {bar.phone && (
                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4 shrink-0" />
                    <span>{bar.phone}</span>
                  </div>
                )}
                {bar.email && (
                  <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4 shrink-0" />
                    <span className="break-all">{bar.email}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Menu nav */}
            <div className="space-y-3">
              <h3 className="font-semibold">La Carte</h3>
              <button
                className="w-full text-left border-none p-0 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-xl"
                onClick={() => navigate(`/bar/${bar.id}/menu`)}
              >
                <Card className="border-none shadow-sm bg-secondary/20 cursor-pointer hover:bg-secondary/30 transition-colors">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <Beer className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold">Voir la carte du bar</h3>
                        <p className="text-sm text-muted-foreground">
                          Boissons, Cocktails, Snacks...
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </CardContent>
                </Card>
              </button>
            </div>
          </div>
        </div>

        {/* Gallery */}
        {gallery.length > 0 && (
          <div className="space-y-4">
            <h2 className="font-bold text-lg">Galerie</h2>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3">
              {gallery.map(img => (
                <button
                  key={img}
                  className="aspect-[4/3] overflow-hidden rounded-lg cursor-pointer hover:opacity-90 transition-opacity focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                  onClick={() => setSelectedImage(img)}
                >
                  <img
                    src={img}
                    alt={bar.name}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Reviews */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg">Avis</h2>
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-primary"
              onClick={() => navigate(`/bar/${bar.id}/reviews`)}
            >
              Voir tout <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          </div>

          {ratings.length > 0 ? (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-4">
              {ratings.map(review => (
                <Card
                  key={review.id}
                  className="border border-border shadow-sm bg-card h-full"
                >
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-foreground">
                        {review.user?.username || "Utilisateur"}
                      </span>
                      <div className="flex items-center gap-1">
                        <span className="text-sm text-muted-foreground">
                          {review.rating}/5
                        </span>
                        <ReviewStarRating rating={review.rating} />
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground italic leading-relaxed">
                      "{review.comment}"
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">
              Aucun avis pour le moment.
            </p>
          )}

          <Button
            className="w-full font-semibold"
            size="lg"
            onClick={() => navigate(`/bar/${bar.id}/review/new`)}
          >
            Laisser un avis
          </Button>
        </div>
      </div>

      {/* Image Modal for Fullscreen View */}
      {selectedImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 animate-in fade-in duration-200">
          <button
            className="absolute inset-0 w-full h-full bg-transparent border-none cursor-default"
            onClick={() => setSelectedImage(null)}
            aria-label="Fermer la vue"
          />
          <div className="relative w-full h-full flex flex-col items-center justify-center pointer-events-none">
            <button
              className="absolute top-4 right-4 text-white bg-white/10 p-2 rounded-full hover:bg-white/20 z-50 transition-colors backdrop-blur-md pointer-events-auto"
              onClick={e => {
                e.stopPropagation()
                setSelectedImage(null)
              }}
            >
              <X className="h-6 w-6" />
            </button>
            <div className="w-full h-full flex items-center pointer-events-auto">
              <Carousel
                opts={{
                  align: "center",
                  startIndex: Math.max(0, gallery.indexOf(selectedImage)),
                  loop: gallery.length > 1,
                }}
                className="w-full h-full flex items-center"
                onClick={e => e.stopPropagation()}
              >
                <CarouselContent>
                  {gallery.map((img, idx) => (
                    <CarouselItem
                      key={img}
                      className="flex items-center justify-center h-[100dvh]"
                    >
                      <img
                        src={img}
                        alt={`Vue détaillée ${idx + 1}`}
                        className="max-w-full max-h-[85dvh] object-contain"
                      />
                    </CarouselItem>
                  ))}
                </CarouselContent>
              </Carousel>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
