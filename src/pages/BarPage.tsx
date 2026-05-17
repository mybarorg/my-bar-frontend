import { useState, useEffect } from "react"
import { useParams, useNavigate, type NavigateFunction } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"
import { useMediaQuery } from "@/hooks/useMediaQuery"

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
  MapPin,
  ExternalLink,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel"
import { apiService } from "@/services/api"
import { BarResDto } from "@/api/models/BarResDto"
import { RatingResDto } from "@/api/models/RatingResDto"
import { ScheduleResDto } from "@/api/models/ScheduleResDto"
import { OffsetPaginatedDto } from "@/api/models/OffsetPaginatedDto"
import { toast } from "sonner"
import { writeToClipboard } from "@/lib/clipboard"
import type { LucideIcon } from "lucide-react"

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

export type BarActionItem = {
  icon: LucideIcon
  label: string
  onClick: () => void
  disabled?: boolean
}

function BarHoursSection({
  schedules,
  isOpen,
  todayIndex,
  compact,
}: {
  schedules: ScheduleResDto[]
  isOpen: boolean
  todayIndex: number
  compact?: boolean
}) {
  return (
    <Card
      className={cn("border-none shadow-sm bg-secondary/20", compact && "")}
    >
      <CardContent className={cn("p-4", compact && "p-5")}>
        <div className="flex items-center justify-between mb-4">
          <h3 className={cn("font-semibold", compact && "text-base")}>
            Horaires
          </h3>
          <div className="flex items-center gap-2 flex-wrap justify-end">
            <span
              className={cn(
                "text-xs font-semibold px-2 py-0.5 rounded-full",
                isOpen
                  ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300"
                  : "bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-300"
              )}
            >
              {isOpen ? "Ouvert" : "Fermé"}
            </span>
          </div>
        </div>

        {schedules.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Horaires non renseignés
          </p>
        ) : (
          <div className={cn("space-y-1", compact && "space-y-0.5")}>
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
  )
}

function BarImageLightbox({
  gallery,
  selectedImage,
  onClose,
}: {
  gallery: string[]
  selectedImage: string | null
  onClose: () => void
}) {
  if (!selectedImage) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 animate-in fade-in duration-200">
      <button
        type="button"
        className="absolute inset-0 w-full h-full bg-transparent border-none cursor-default"
        onClick={onClose}
        aria-label="Fermer la vue"
      />
      <div className="relative w-full h-full flex flex-col items-center justify-center pointer-events-none">
        <button
          type="button"
          className="absolute top-4 right-4 text-white bg-white/10 p-2 rounded-full hover:bg-white/20 z-50 transition-colors backdrop-blur-md pointer-events-auto"
          onClick={e => {
            e.stopPropagation()
            onClose()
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
  )
}

type BarLayoutsProps = {
  bar: BarResDto
  navigate: NavigateFunction
  bgImage: string | undefined
  averageRating: number
  ratings: RatingResDto[]
  gallery: string[]
  schedules: ScheduleResDto[]
  isOpen: boolean
  todayIndex: number
  tags: string[]
  actions: BarActionItem[]
  isAuthenticated: boolean
  isLiked: boolean
  handleToggleLike: () => void
  handleShare: () => void
  selectedImage: string | null
  setSelectedImage: (v: string | null) => void
}

function BarMobileLayout({
  bar,
  navigate,
  bgImage,
  averageRating,
  ratings,
  gallery,
  schedules,
  isOpen,
  todayIndex,
  tags,
  actions,
  isAuthenticated,
  isLiked,
  handleToggleLike,
  selectedImage,
  setSelectedImage,
}: BarLayoutsProps) {
  return (
    <div className="lg:hidden min-h-screen bg-background pb-24 safe-area-pb">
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

        <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-10 safe-area-pt">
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
        <div>
          <h1 className="text-3xl font-bold mb-2">{bar.name}</h1>
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            <span className="font-medium text-foreground">
              {averageRating || "N/A"}
            </span>
            <span>({ratings.length} avis)</span>
            <span>•</span>
            <span className="truncate">{bar.address}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {tags.map(tag => (
              <Badge key={tag} variant="secondary" className="bg-secondary/50">
                {tag}
              </Badge>
            ))}
          </div>
        </div>

        <div className="flex justify-between gap-4 overflow-x-auto pb-2 scrollbar-hide">
          {actions.map((action, idx) => (
            <button
              key={idx}
              type="button"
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

        <BarHoursSection
          schedules={schedules}
          isOpen={isOpen}
          todayIndex={todayIndex}
        />

        <div className="space-y-2">
          <h3 className="font-bold text-lg">À propos</h3>
          <p className="text-muted-foreground leading-relaxed">
            Aucune description disponible.
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-lg">La Carte</h3>
          </div>
          <button
            type="button"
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
                    <h4 className="font-semibold">Voir la carte du bar</h4>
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

        <div className="space-y-3">
          <h3 className="font-bold text-lg">Événements</h3>
          <Card className="overflow-hidden border-none shadow-sm bg-secondary/20">
            <div className="flex">
              <div className="w-20 bg-background/50 flex flex-col items-center justify-center p-2 border-r border-border/50">
                <span className="text-xs font-medium text-muted-foreground">
                  Ven
                </span>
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

        {gallery.length > 0 && (
          <div className="space-y-3">
            <h3 className="font-bold text-lg">Galerie</h3>
            <div className="flex gap-3 overflow-x-auto pb-4 -mx-5 px-5 scrollbar-hide">
              {gallery.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="h-32 w-48 overflow-hidden rounded-lg shrink-0 cursor-pointer hover:opacity-90 transition-opacity focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                  onClick={() => setSelectedImage(img)}
                >
                  <img
                    src={img}
                    alt={`Galerie ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-lg">Avis</h3>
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
            <Carousel opts={{ align: "start", loop: false }} className="w-full">
              <CarouselContent className="-ml-4">
                {ratings.map(review => (
                  <CarouselItem
                    key={review.id}
                    className="pl-4 basis-[85%] sm:basis-[70%]"
                  >
                    <Card className="border border-border shadow-sm bg-card h-full">
                      <CardContent className="p-4 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-foreground">
                            {review.user?.username || "Utilisateur"}
                          </span>
                          <div className="flex items-center gap-1">
                            <span className="text-sm text-muted-foreground">
                              {review.rating}/5
                            </span>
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

        <div className="space-y-4 pt-4 border-t">
          <h3 className="font-bold text-lg">Coordonnées</h3>
          <div className="space-y-3">
            {bar.phone && (
              <div className="flex items-center gap-3 text-muted-foreground">
                <Phone className="h-5 w-5 shrink-0" />
                <span>{bar.phone}</span>
              </div>
            )}
            {bar.email && (
              <a
                href={`mailto:${bar.email}`}
                className="flex items-center gap-3 text-muted-foreground hover:text-foreground"
              >
                <Mail className="h-5 w-5 shrink-0" />
                <span>{bar.email}</span>
              </a>
            )}
          </div>
        </div>
      </div>

      <BarImageLightbox
        gallery={gallery}
        selectedImage={selectedImage}
        onClose={() => setSelectedImage(null)}
      />
    </div>
  )
}

function BarDesktopLayout({
  bar,
  navigate,
  bgImage,
  averageRating,
  ratings,
  gallery,
  schedules,
  isOpen,
  todayIndex,
  tags,
  actions,
  isAuthenticated,
  isLiked,
  handleToggleLike,
  handleShare,
  selectedImage,
  setSelectedImage,
}: BarLayoutsProps) {
  const galleryExtras = bgImage
    ? gallery.filter(img => img !== bgImage)
    : [...gallery]

  return (
    <div className="hidden lg:block pb-16 bg-muted/20 min-h-[calc(100dvh-3.5rem)]">
      <div className="sticky top-14 z-30 border-b border-border/60 bg-background/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 xl:px-8 h-14 flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0"
            onClick={() => navigate(-1)}
            aria-label="Retour"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">
              Fiche établissement
            </p>
            <p className="font-semibold truncate">{bar.name}</p>
          </div>
          <Button variant="outline" size="sm" onClick={handleShare}>
            <Share2 className="h-4 w-4 mr-2" />
            Partager
          </Button>
          {isAuthenticated && (
            <Button
              variant="outline"
              size="icon"
              onClick={handleToggleLike}
              aria-label={
                isLiked ? "Retirer des favoris" : "Ajouter aux favoris"
              }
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

      <div className="max-w-7xl mx-auto px-6 xl:px-8 py-8 xl:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] xl:grid-cols-[minmax(0,1fr)_420px] gap-10 xl:gap-14 items-start">
          <div className="space-y-10 min-w-0">
            <section className="rounded-2xl overflow-hidden border border-border/80 bg-card shadow-sm">
              <div className="aspect-[21/9] max-h-[420px] bg-muted relative">
                {bgImage ? (
                  <img
                    src={bgImage}
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <Beer className="h-20 w-20 text-muted-foreground/25" />
                  </div>
                )}
              </div>
            </section>

            {galleryExtras.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold tracking-tight">
                    Galerie
                  </h2>
                  <span className="text-sm text-muted-foreground">
                    {gallery.length} photo{gallery.length > 1 ? "s" : ""}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
                  {galleryExtras.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className="aspect-[4/3] rounded-xl overflow-hidden border border-border/60 hover:opacity-95 hover:ring-2 hover:ring-primary/30 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      onClick={() => setSelectedImage(img)}
                    >
                      <img
                        src={img}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </section>
            )}

            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">À propos</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground leading-relaxed text-sm">
                    Aucune description disponible pour cet établissement.
                  </p>
                </CardContent>
              </Card>

              <button
                type="button"
                className="text-left rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                onClick={() => navigate(`/bar/${bar.id}/menu`)}
              >
                <Card className="h-full border-primary/15 bg-gradient-to-br from-primary/[0.06] to-transparent hover:border-primary/30 transition-colors cursor-pointer shadow-sm">
                  <CardContent className="p-6 flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-xl bg-primary/15 flex items-center justify-center">
                        <Beer className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">
                          Carte & boissons
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          Consulter les prix et la carte du bar
                        </p>
                      </div>
                      <ChevronRight className="h-5 w-5 text-muted-foreground ml-auto shrink-0" />
                    </div>
                  </CardContent>
                </Card>
              </button>
            </div>

            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold tracking-tight">
                  Prochains événements
                </h2>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-muted-foreground"
                  onClick={() => navigate("/events")}
                >
                  Voir l&apos;agenda
                  <ExternalLink className="ml-1 h-3.5 w-3.5" />
                </Button>
              </div>
              <Card className="overflow-hidden border-border/60 shadow-sm">
                <div className="flex">
                  <div className="w-24 shrink-0 bg-muted/50 flex flex-col items-center justify-center p-4 border-r border-border/50">
                    <span className="text-xs font-medium text-muted-foreground">
                      Ven
                    </span>
                    <span className="text-2xl font-bold">28</span>
                  </div>
                  <CardContent className="flex-1 flex items-center justify-between py-5 px-6">
                    <div>
                      <h4 className="font-semibold text-lg">
                        Soirée Halloween
                      </h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        20h – 23h · Exemple
                      </p>
                    </div>
                    <Button variant="outline" size="sm">
                      Détails
                      <ChevronRight className="ml-1 h-4 w-4" />
                    </Button>
                  </CardContent>
                </div>
              </Card>
            </section>

            <section>
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-xl font-semibold tracking-tight">
                  Avis clients
                  <span className="ml-2 text-sm font-normal text-muted-foreground">
                    ({ratings.length})
                  </span>
                </h2>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(`/bar/${bar.id}/reviews`)}
                >
                  Tous les avis
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </div>

              {ratings.length > 0 ? (
                <div className="grid sm:grid-cols-2 gap-4">
                  {ratings.map(review => (
                    <Card
                      key={review.id}
                      className="border-border/80 shadow-sm bg-card"
                    >
                      <CardContent className="p-5 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-semibold">
                            {review.user?.username || "Utilisateur"}
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            <span className="text-sm text-muted-foreground">
                              {review.rating}/5
                            </span>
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
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          « {review.comment} »
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="border-dashed bg-muted/30">
                  <CardContent className="py-10 text-center text-muted-foreground">
                    Aucun avis pour le moment. Soyez le premier à donner votre
                    avis.
                  </CardContent>
                </Card>
              )}

              <Button
                className="mt-6"
                size="lg"
                onClick={() => navigate(`/bar/${bar.id}/review/new`)}
              >
                Rédiger un avis
              </Button>
            </section>
          </div>

          <aside className="lg:sticky lg:top-[7.5rem] space-y-6 shrink-0">
            <Card className="shadow-md border-border/60 overflow-hidden">
              <CardContent className="p-6 space-y-5">
                <div>
                  <h1 className="text-2xl xl:text-3xl font-bold leading-tight tracking-tight">
                    {bar.name}
                  </h1>
                  <div className="flex items-center gap-2 mt-3 text-muted-foreground">
                    <Star className="h-5 w-5 fill-yellow-400 text-yellow-400 shrink-0" />
                    <span className="font-semibold text-foreground text-lg">
                      {averageRating || "—"}
                    </span>
                    <span className="text-sm">· {ratings.length} avis</span>
                  </div>
                </div>

                <div className="flex items-start gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4 shrink-0 mt-0.5 text-primary" />
                  <span className="leading-snug">{bar.address}</span>
                </div>

                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {tags.map(tag => (
                      <Badge key={tag} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}

                <div className="flex flex-col gap-2 pt-1">
                  {actions.map((action, idx) => (
                    <Button
                      key={idx}
                      variant={idx === 0 ? "default" : "outline"}
                      className="w-full justify-start gap-3 h-11"
                      onClick={action.onClick}
                      disabled={action.disabled}
                    >
                      <action.icon className="h-5 w-5 shrink-0" />
                      {action.label}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <BarHoursSection
              schedules={schedules}
              isOpen={isOpen}
              todayIndex={todayIndex}
              compact
            />

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Coordonnées</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 pt-0">
                {bar.phone && (
                  <div className="flex items-center gap-3 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span>{bar.phone}</span>
                  </div>
                )}
                {bar.email && (
                  <a
                    href={`mailto:${bar.email}`}
                    className="flex items-center gap-3 text-sm text-primary hover:underline"
                  >
                    <Mail className="h-4 w-4 shrink-0" />
                    {bar.email}
                  </a>
                )}
                {!bar.phone && !bar.email && (
                  <p className="text-sm text-muted-foreground">
                    Non renseignées
                  </p>
                )}
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>

      <BarImageLightbox
        gallery={gallery}
        selectedImage={selectedImage}
        onClose={() => setSelectedImage(null)}
      />
    </div>
  )
}

export default function BarPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { isLoading: isAuthLoading, isAuthenticated } = useAuth()
  const isDesktop = useMediaQuery("(min-width: 1024px)")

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
        const barData = await apiService.bars.barControllerFindBarV1({ id })
        setBar(barData)

        if (isAuthenticated) {
          try {
            const likesRes =
              await apiService.barLikes.barLikeControllerFindMyLikesV1({
                limit: 50,
                page: 1,
              })
            const likes = likesRes.data as unknown as {
              id: string
              barId: string
            }[]
            const liked = likes.some(l => l.barId === id)
            setIsLiked(liked)
          } catch (err) {
            console.error("Failed to fetch initial like status", err)
          }
        }

        const ratingsResponse: OffsetPaginatedDto =
          await apiService.ratings.ratingControllerFindBarRatingsV1({
            barId: id,
            page: 1,
            limit: 5,
          })

        const fetchedRatings = ratingsResponse.data as unknown as RatingResDto[]
        setRatings(fetchedRatings)

        try {
          const schedulesRes =
            await apiService.schedules.scheduleControllerFindAllV1({
              limit: 100,
              page: 1,
            })
          const all =
            (schedulesRes as unknown as { data: ScheduleResDto[] }).data ?? []
          setSchedules(all.filter(s => s.bar_id === id))
        } catch {
          // ignore
        }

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
  }, [id, isAuthenticated])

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
          url: window.location.href,
        })
      } catch (error) {
        console.error(error)
      }
    } else {
      await writeToClipboard(window.location.href)
      toast.success("Lien copié dans le presse-papiers")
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
      window.open(
        `https://www.google.com/maps/dir/?api=1&destination=${bar.latitude},${bar.longitude}`,
        "_blank"
      )
    } else if (bar.address) {
      window.open(
        `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(bar.address)}`,
        "_blank"
      )
    } else {
      toast.error("L'adresse du bar n'est pas disponible")
    }
  }

  const bgImage = bar.favoritePicture
  const isOpen = bar.is_open
  const todayIndex = new Date().getDay()
  const tags = bar.favorites ?? []

  const actions: BarActionItem[] = [
    { icon: Navigation, label: "Itinéraire", onClick: handleNavigation },
    {
      icon: Globe,
      label: "Voir sur la carte",
      onClick: () => navigate(`/map/${bar.id}`),
    },
    {
      icon: Phone,
      label: "Appeler",
      onClick: handleCall,
      disabled: !bar.phone,
    },
    { icon: Share2, label: "Partager", onClick: handleShare },
  ]

  const layoutProps: BarLayoutsProps = {
    bar,
    navigate,
    bgImage,
    averageRating,
    ratings,
    gallery,
    schedules,
    isOpen,
    todayIndex,
    tags,
    actions,
    isAuthenticated,
    isLiked,
    handleToggleLike,
    handleShare,
    selectedImage,
    setSelectedImage,
  }

  return (
    <>
      {!isDesktop && <BarMobileLayout {...layoutProps} />}
      {isDesktop && <BarDesktopLayout {...layoutProps} />}
    </>
  )
}
