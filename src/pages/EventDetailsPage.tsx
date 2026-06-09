import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Clock,
  Share2,
  Users,
  ChevronRight,
  Loader2,
  Beer,
  Navigation,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import type { EventResDto } from "@/api/models/EventResDto"
import { apiService } from "@/services/api"
import { format } from "date-fns"
import { fr } from "date-fns/locale"
import { useAuth } from "@/hooks/useAuth"
import { useIsMobile } from "@/hooks/use-mobile"
import { writeToClipboard } from "@/lib/clipboard"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import type { UserResDto } from "@/api/models/UserResDto"

function getRegisterButtonLabel(
  isSubmitting: boolean,
  isFull: boolean
): string {
  if (isSubmitting) return "Inscription..."
  if (isFull) return "Complet"
  return "S'inscrire à l'événement"
}

function getProgressBarColorClass(
  isFull: boolean,
  progressPercent: number
): string {
  if (isFull || progressPercent >= 100) return "bg-red-500"
  if (progressPercent >= 80) return "bg-amber-500"
  return "bg-emerald-500"
}

function EventStatusBadge({ event }: Readonly<{ event: EventResDto }>) {
  if (event.isFinished) {
    return (
      <Badge
        variant="secondary"
        className="bg-secondary text-secondary-foreground px-4 py-2 rounded-full"
      >
        Terminé
      </Badge>
    )
  }
  if (event.isStarted) {
    return (
      <Badge className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-full">
        En cours
      </Badge>
    )
  }
  return (
    <Badge
      variant="outline"
      className="bg-background border-primary/50 text-primary px-4 py-2 rounded-full"
    >
      À venir
    </Badge>
  )
}

function useEventDetails(eventId: string | undefined, user: UserResDto | null) {
  const [event, setEvent] = useState<EventResDto | null>(null)
  const [loading, setLoading] = useState(true)
  const [userEventId, setUserEventId] = useState<string | null>(null)

  useEffect(() => {
    const fetchEventData = async () => {
      if (!eventId) return
      try {
        const data = await apiService.events.eventControllerFindOneV1({
          id: eventId,
        })
        setEvent(data)

        if (user) {
          const myEvents =
            await apiService.userEvents.userEventControllerGetMyEventsV1()
          const userEvent = myEvents.find(ue => ue.event.id === eventId)
          if (userEvent) {
            setUserEventId(userEvent.id)
          }
        }
      } catch (error) {
        console.error("Failed to fetch event data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchEventData()
  }, [eventId, user])

  return { event, setEvent, loading, userEventId, setUserEventId }
}

export default function EventDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const isMobile = useIsMobile()
  const { event, setEvent, loading, userEventId, setUserEventId } =
    useEventDetails(id, user ?? null)

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [alert, setAlert] = useState<{
    type: "success" | "error"
    message: string
  } | null>(null)

  useEffect(() => {
    if (!alert) return
    const timer = setTimeout(() => setAlert(null), 5000)
    return () => clearTimeout(timer)
  }, [alert])

  const handleRegister = async () => {
    if (!event) return
    if (!user) {
      navigate("/login", { state: { from: `/events/${id}` } })
      return
    }

    setIsSubmitting(true)
    try {
      const res = await apiService.userEvents.userEventControllerCreateV1({
        requestBody: {
          userId: user.id,
          eventId: event.id,
        },
      })
      setUserEventId(res.id)
      setEvent(prev =>
        prev
          ? {
              ...prev,
              currentCapacity: prev.currentCapacity + 1,
              isFull: prev.currentCapacity + 1 >= prev.capacity,
            }
          : null
      )
      setAlert({
        type: "success",
        message:
          "Vous êtes bien inscrit à cet événement. Rendez-vous dans Mes billets pour voir votre QR code.",
      })
    } catch (error) {
      console.error("Failed to register for event:", error)
      setAlert({
        type: "error",
        message:
          "Une erreur est survenue lors de l'inscription. Veuillez réessayer.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleUnregister = async () => {
    if (!userEventId || !event) return
    setIsSubmitting(true)
    try {
      await apiService.userEvents.userEventControllerDeleteV1({
        id: userEventId,
      })
      setUserEventId(null)
      setEvent(prev =>
        prev
          ? {
              ...prev,
              currentCapacity: prev.currentCapacity - 1,
              isFull: false,
            }
          : null
      )
      setAlert({
        type: "success",
        message: "Vous êtes désinscrit de cet événement.",
      })
    } catch (error) {
      console.error("Failed to unregister from event:", error)
      setAlert({
        type: "error",
        message:
          "Une erreur est survenue lors de la désinscription. Veuillez réessayer.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleAddToCalendar = () => {
    if (!event) return

    const startDate = new Date(event.startDate)
    const endDate = new Date(event.finishDate)

    const formatDateICS = (date: Date) => {
      return date.toISOString().replace(/-|:|\.\d\d\d/g, "")
    }

    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//MyBar//Event Calendar//FR",
      "BEGIN:VEVENT",
      `UID:${event.id}@mybar.app`,
      `DTSTAMP:${formatDateICS(new Date())}`,
      `DTSTART:${formatDateICS(startDate)}`,
      `DTEND:${formatDateICS(endDate)}`,
      `SUMMARY:${event.title}`,
      `DESCRIPTION:${event.description || ""}`,
      `LOCATION:${bar?.name || ""}, ${bar?.address || ""}, ${bar?.city || ""}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n")

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" })
    const link = document.createElement("a")
    link.href = globalThis.URL.createObjectURL(blob)
    link.setAttribute("download", `${event.title.replace(/\s+/g, "_")}.ics`)
    document.body.appendChild(link)
    link.click()
    link.remove()

    toast.success("Événement ajouté au calendrier (téléchargement lancé)")
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    )
  }

  if (!event) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center p-8">
          <h2 className="text-xl font-semibold mb-2">Événement introuvable</h2>
          <Button onClick={() => navigate(-1)}>Retour</Button>
        </div>
      </div>
    )
  }

  const { bar } = event
  const progressPercent = Math.min(
    100,
    Math.round((event.currentCapacity / event.capacity) * 100)
  )

  const handleNavigation = () => {
    if (bar?.latitude != null && bar?.longitude != null) {
      globalThis.open(
        `https://www.google.com/maps/dir/?api=1&destination=${bar.latitude},${bar.longitude}`,
        "_blank"
      )
      return
    }
    if (bar?.address) {
      globalThis.open(
        `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(bar.address)}`,
        "_blank"
      )
      return
    }
    toast.error("L'adresse du bar n'est pas disponible")
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: event.title,
          text: `Rejoins-moi pour l'événement "${event.title}" à ${bar?.name} !`,
          url: globalThis.location.href,
        })
      } catch (error) {
        console.error(error)
      }
    } else {
      await writeToClipboard(globalThis.location.href)
    }
  }

  const actions = [
    {
      icon: Navigation,
      label: "S'y rendre",
      onClick: handleNavigation,
      disabled: !bar?.address,
    },
    { icon: Calendar, label: "Calendrier", onClick: handleAddToCalendar },
    { icon: Share2, label: "Partager", onClick: handleShare },
  ]

  if (isMobile) {
    return (
      // MOBILE LAYOUT — unchanged
      <div className="min-h-screen bg-background pb-28">
        {alert && (
          <div
            className={cn(
              "fixed top-4 left-4 right-4 z-50 flex items-start gap-3 rounded-xl border p-4 shadow-lg animate-in slide-in-from-top-4 fade-in duration-300",
              alert.type === "success"
                ? "bg-emerald-50 border-emerald-200 dark:bg-emerald-950 dark:border-emerald-800"
                : "bg-red-50 border-red-200 dark:bg-red-950 dark:border-red-800"
            )}
          >
            {alert.type === "success" ? (
              <CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="h-6 w-6 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
            )}
            <div className="flex-1 min-w-0">
              <p
                className={cn(
                  "font-semibold",
                  alert.type === "success"
                    ? "text-emerald-800 dark:text-emerald-200"
                    : "text-red-800 dark:text-red-200"
                )}
              >
                {alert.type === "success" ? "Inscription confirmée" : "Erreur"}
              </p>
              <p
                className={cn(
                  "text-sm mt-0.5",
                  alert.type === "success"
                    ? "text-emerald-700 dark:text-emerald-300"
                    : "text-red-700 dark:text-red-300"
                )}
              >
                {alert.message}
              </p>
            </div>
            <button
              onClick={() => setAlert(null)}
              className={cn(
                "p-1 rounded-md shrink-0",
                alert.type === "success"
                  ? "hover:bg-emerald-200 dark:hover:bg-emerald-800"
                  : "hover:bg-red-200 dark:hover:bg-red-800"
              )}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
        {/* Header Image */}
        <div className="relative h-72 w-full">
          {event.favoritePicture || bar?.favoritePicture ? (
            <button
              type="button"
              className="w-full h-full p-0 border-0 cursor-pointer hover:brightness-95 transition-all duration-300"
              onClick={() => {
                const img = event.favoritePicture || bar?.favoritePicture
                if (img) setSelectedImage(img)
              }}
              aria-label="Agrandir l'image de l'événement"
            >
              <img
                src={event.favoritePicture || bar?.favoritePicture}
                alt={event.title}
                className="w-full h-full object-cover pointer-events-none"
              />
            </button>
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-muted">
              <Calendar className="h-12 w-12 text-muted-foreground/20 animate-pulse" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/60" />

          {/* Top Navigation */}
          <div className="absolute top-5 left-0 right-0 p-4 flex justify-between items-center z-10 safe-area-pt">
            <Button
              variant="secondary"
              size="icon"
              className="rounded-full bg-background/20 backdrop-blur-md hover:bg-background/40 text-white border-none active:scale-95 transition-transform"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <Button
              variant="secondary"
              size="icon"
              className="rounded-full bg-background/20 backdrop-blur-md hover:bg-background/40 text-white border-none active:scale-95 transition-transform"
              onClick={handleShare}
            >
              <Share2 className="h-5 w-5" />
            </Button>
          </div>
        </div>

        <div className="px-5 -mt-12 relative z-20 space-y-6">
          {/* Title and Badges */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <EventStatusBadge event={event} />
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground mb-4 mt-10">
              {event.title}
            </h1>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-between gap-4 overflow-x-auto pb-2 scrollbar-hide">
            {actions.map(action => (
              <button
                key={action.label}
                onClick={action.onClick}
                disabled={action.disabled}
                className="flex flex-col items-center gap-2 min-w-[70px] focus:outline-none"
              >
                <div
                  className={cn(
                    "h-14 w-14 rounded-2xl flex items-center justify-center border transition-all duration-300",
                    action.disabled
                      ? "bg-muted text-muted-foreground cursor-not-allowed"
                      : "bg-background hover:bg-primary/5 hover:border-primary/30 border-input active:scale-95 shadow-sm"
                  )}
                >
                  <action.icon className="h-6 w-6 text-foreground" />
                </div>
                <span className="text-xs font-semibold text-foreground/80">
                  {action.label}
                </span>
              </button>
            ))}
          </div>

          {/* Participants + Register */}
          <div className="space-y-4 bg-secondary/10 p-4 rounded-2xl border border-border/30 shadow-sm">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm font-semibold">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Users className="h-4 w-4 text-primary" />
                  <span>Participants</span>
                </div>
                <span className="text-foreground">
                  {event.currentCapacity}{" "}
                  <span className="text-muted-foreground">
                    / {event.capacity}
                  </span>
                </span>
              </div>
              <div className="w-full h-2.5 bg-secondary rounded-full overflow-hidden relative">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-500 ease-out",
                    getProgressBarColorClass(event.isFull, progressPercent)
                  )}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              {event.isFull && (
                <p className="text-xs text-red-500 font-medium animate-pulse flex items-center gap-1">
                  ⚠️ Cet événement est complet. Les inscriptions sont fermées.
                </p>
              )}
            </div>

            {/* Register / Unregister button */}
            {userEventId ? (
              <Button
                variant="destructive"
                className="w-full h-12 rounded-xl text-md font-bold shadow-lg hover:shadow-red-500/10 active:scale-98 transition-all"
                disabled={isSubmitting || event.isFinished}
                onClick={handleUnregister}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Désinscription...
                  </>
                ) : (
                  "Se désinscrire"
                )}
              </Button>
            ) : (
              <Button
                className="w-full h-12 rounded-xl text-md font-bold shadow-lg hover:shadow-primary/10 active:scale-98 transition-all"
                disabled={isSubmitting || event.isFull || event.isFinished}
                onClick={handleRegister}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {getRegisterButtonLabel(true, event.isFull)}
                  </>
                ) : (
                  getRegisterButtonLabel(false, event.isFull)
                )}
              </Button>
            )}
          </div>

          {/* Info Cards Grid */}
          <div className="grid grid-cols-2 gap-3">
            <Card className="bg-secondary/10 border border-border/30 shadow-none rounded-2xl">
              <CardContent className="p-4 flex flex-col items-center justify-center text-center gap-1">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center mb-1">
                  <Calendar className="h-5 w-5 text-primary" />
                </div>
                <span className="text-xs text-muted-foreground font-medium">
                  Date
                </span>
                <span className="font-bold text-sm text-foreground">
                  {format(new Date(event.startDate), "d MMMM yyyy", {
                    locale: fr,
                  })}
                </span>
              </CardContent>
            </Card>
            <Card className="bg-secondary/10 border border-border/30 shadow-none rounded-2xl">
              <CardContent className="p-4 flex flex-col items-center justify-center text-center gap-1">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center mb-1">
                  <Clock className="h-5 w-5 text-primary" />
                </div>
                <span className="text-xs text-muted-foreground font-medium">
                  Horaire
                </span>
                <span className="font-bold text-sm text-foreground">
                  {format(new Date(event.startDate), "HH:mm")} -{" "}
                  {format(new Date(event.finishDate), "HH:mm")}
                </span>
              </CardContent>
            </Card>
          </div>

          {/* Description */}
          {event.description && (
            <div className="space-y-2.5">
              <h2 className="font-extrabold text-lg text-foreground">
                À propos
              </h2>
              <p className="text-foreground leading-relaxed text-sm">
                {event.description}
              </p>
            </div>
          )}

          {event.url && (
            <div className="space-y-2">
              <h2 className="font-extrabold text-lg text-foreground">
                Lien de l'événement
              </h2>
              <a
                href={event.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline break-all text-sm font-medium"
              >
                {event.url}
              </a>
            </div>
          )}

          {/* Location / Bar */}
          <div className="space-y-3">
            <h2 className="font-extrabold text-lg text-foreground">Lieu</h2>
            <Card
              className="border border-border/50 shadow-sm bg-card cursor-pointer hover:bg-secondary/40 hover:border-primary/20 transition-all duration-300 rounded-2xl overflow-hidden active:scale-[0.99]"
              onClick={() => bar?.id && navigate(`/bar/${bar.id}`)}
            >
              <CardContent className="p-3 flex items-center gap-3.5">
                {bar?.favoritePicture ? (
                  <div className="h-16 w-16 rounded-xl overflow-hidden shrink-0 border border-border/20 shadow-sm">
                    <img
                      src={bar.favoritePicture}
                      alt={bar.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="h-16 w-16 rounded-xl bg-primary/5 flex items-center justify-center shrink-0 border border-border/20">
                    <Beer className="h-6 w-6 text-primary/75" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-foreground truncate">
                    {bar?.name}
                  </h3>
                  <div className="flex items-center gap-1.5 text-sm text-muted-foreground mt-1">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-primary/70" />
                    <span className="truncate">
                      {bar?.address}, {bar?.city}
                    </span>
                  </div>
                </div>
                <div className="shrink-0 pr-1">
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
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
              <div className="w-full h-full flex items-center justify-center pointer-events-auto p-4">
                <img
                  src={selectedImage}
                  alt="Vue détaillée de l'événement"
                  className="max-w-full max-h-[85dvh] object-contain rounded-lg shadow-2xl"
                />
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
        {alert && (
          <div
            className={cn(
              "fixed top-16 left-4 right-4 z-50 flex items-start gap-3 rounded-xl border p-4 shadow-lg animate-in slide-in-from-top-4 fade-in duration-300 max-w-7xl mx-auto",
              alert.type === "success"
                ? "bg-emerald-50 border-emerald-200 dark:bg-emerald-950 dark:border-emerald-800"
                : "bg-red-50 border-red-200 dark:bg-red-950 dark:border-red-800"
            )}
          >
            {alert.type === "success" ? (
              <CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="h-6 w-6 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
            )}
            <div className="flex-1 min-w-0">
              <p
                className={cn(
                  "font-semibold text-lg",
                  alert.type === "success"
                    ? "text-emerald-800 dark:text-emerald-200"
                    : "text-red-800 dark:text-red-200"
                )}
              >
                {alert.type === "success" ? "Inscription confirmée" : "Erreur"}
              </p>
              <p
                className={cn(
                  "text-sm mt-0.5",
                  alert.type === "success"
                    ? "text-emerald-700 dark:text-emerald-300"
                    : "text-red-700 dark:text-red-300"
                )}
              >
                {alert.message}
              </p>
            </div>
            <button
              onClick={() => setAlert(null)}
              className={cn(
                "p-1 rounded-md shrink-0",
                alert.type === "success"
                  ? "hover:bg-emerald-200 dark:hover:bg-emerald-800"
                  : "hover:bg-red-200 dark:hover:bg-red-800"
              )}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
        {/* Hero Image */}
        <div className="relative h-[350px] w-full rounded-xl overflow-hidden">
          {event.favoritePicture || bar?.favoritePicture ? (
            <button
              type="button"
              className="w-full h-full p-0 border-0 cursor-pointer hover:brightness-95 transition-all duration-300"
              onClick={() => {
                const img = event.favoritePicture || bar?.favoritePicture
                if (img) setSelectedImage(img)
              }}
              aria-label="Agrandir l'image de l'événement"
            >
              <img
                src={event.favoritePicture || bar?.favoritePicture}
                alt={event.title}
                className="w-full h-full object-cover pointer-events-none"
              />
            </button>
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-muted">
              <Calendar className="h-12 w-12 text-muted-foreground/20" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/20" />

          {/* Top Navigation */}
          <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10">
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
              onClick={handleShare}
            >
              <Share2 className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Two-column grid */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8">
          {/* Left column */}
          <div className="space-y-6 min-w-0">
            {/* Title + Status */}
            <div>
              <EventStatusBadge event={event} />
              <h1 className="text-3xl font-extrabold tracking-tight text-foreground mt-3">
                {event.title}
              </h1>
            </div>

            {/* Date + Time */}
            <div className="grid grid-cols-2 gap-3">
              <Card className="bg-secondary/10 border border-border/30 shadow-none rounded-2xl">
                <CardContent className="p-4 flex flex-col items-center justify-center text-center gap-1">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center mb-1">
                    <Calendar className="h-5 w-5 text-primary" />
                  </div>
                  <span className="text-xs text-muted-foreground font-medium">
                    Date
                  </span>
                  <span className="font-bold text-sm text-foreground">
                    {format(new Date(event.startDate), "d MMMM yyyy", {
                      locale: fr,
                    })}
                  </span>
                </CardContent>
              </Card>
              <Card className="bg-secondary/10 border border-border/30 shadow-none rounded-2xl">
                <CardContent className="p-4 flex flex-col items-center justify-center text-center gap-1">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center mb-1">
                    <Clock className="h-5 w-5 text-primary" />
                  </div>
                  <span className="text-xs text-muted-foreground font-medium">
                    Horaire
                  </span>
                  <span className="font-bold text-sm text-foreground">
                    {format(new Date(event.startDate), "HH:mm")} -{" "}
                    {format(new Date(event.finishDate), "HH:mm")}
                  </span>
                </CardContent>
              </Card>
            </div>

            {/* Description */}
            {event.description && (
              <div className="space-y-2.5">
                <h2 className="font-bold text-lg text-foreground">À propos</h2>
                <p className="text-foreground leading-relaxed text-sm">
                  {event.description}
                </p>
              </div>
            )}

            {/* URL */}
            {event.url && (
              <div className="space-y-2">
                <h2 className="font-bold text-lg text-foreground">
                  Lien de l'événement
                </h2>
                <a
                  href={event.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline break-all text-sm font-medium"
                >
                  {event.url}
                </a>
              </div>
            )}

            {/* Location / Bar */}
            <div className="space-y-3">
              <h2 className="font-bold text-lg text-foreground">Lieu</h2>
              <Card
                className="border border-border/50 shadow-sm bg-card cursor-pointer hover:bg-secondary/40 hover:border-primary/20 transition-all duration-300 rounded-2xl overflow-hidden"
                onClick={() => bar?.id && navigate(`/bar/${bar.id}`)}
              >
                <CardContent className="p-3 flex items-center gap-3.5">
                  {bar?.favoritePicture ? (
                    <div className="h-16 w-16 rounded-xl overflow-hidden shrink-0 border border-border/20 shadow-sm">
                      <img
                        src={bar.favoritePicture}
                        alt={bar.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="h-16 w-16 rounded-xl bg-primary/5 flex items-center justify-center shrink-0 border border-border/20">
                      <Beer className="h-6 w-6 text-primary/75" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-foreground truncate">
                      {bar?.name}
                    </h3>
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground mt-1">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-primary/70" />
                      <span className="truncate">
                        {bar?.address}, {bar?.city}
                      </span>
                    </div>
                  </div>
                  <div className="shrink-0 pr-1">
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </div>
                </CardContent>
              </Card>
            </div>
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

            {/* Capacity */}
            <Card className="border-none shadow-sm bg-secondary/20">
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between text-sm font-semibold">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Users className="h-4 w-4 text-primary" />
                    <span>Participants</span>
                  </div>
                  <span className="text-foreground">
                    {event.currentCapacity}{" "}
                    <span className="text-muted-foreground">
                      / {event.capacity}
                    </span>
                  </span>
                </div>
                <div className="w-full h-2.5 bg-secondary rounded-full overflow-hidden relative">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-500 ease-out",
                      getProgressBarColorClass(event.isFull, progressPercent)
                    )}
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                {event.isFull && (
                  <p className="text-xs text-red-500 font-medium">
                    Cet événement est complet. Les inscriptions sont fermées.
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Register / Unregister button */}
            {userEventId ? (
              <Button
                variant="destructive"
                className="w-full h-12 rounded-xl text-md font-bold"
                disabled={isSubmitting || event.isFinished}
                onClick={handleUnregister}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Désinscription...
                  </>
                ) : (
                  "Se désinscrire"
                )}
              </Button>
            ) : (
              <Button
                className="w-full h-12 rounded-xl text-md font-bold"
                disabled={isSubmitting || event.isFull || event.isFinished}
                onClick={handleRegister}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {getRegisterButtonLabel(true, event.isFull)}
                  </>
                ) : (
                  getRegisterButtonLabel(false, event.isFull)
                )}
              </Button>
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
            <div className="w-full h-full flex items-center justify-center pointer-events-auto p-4">
              <img
                src={selectedImage}
                alt="Vue détaillée de l'événement"
                className="max-w-full max-h-[85dvh] object-contain rounded-lg shadow-2xl"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
