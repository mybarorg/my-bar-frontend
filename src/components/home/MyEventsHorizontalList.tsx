import { useEffect, useState } from "react"
import { HorizontalList } from "./HorizontalList"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"
import { apiService } from "@/services/api"
import { UserEventResDto } from "@/api/models/UserEventResDto"
import { Calendar, QrCode, MapPin, ArrowLeft } from "lucide-react"
import { format } from "date-fns"
import { fr } from "date-fns/locale"
import QRCode from "react-qr-code"
import { useNavigate } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"

type Props = Readonly<{
  variant?: "horizontal" | "grid"
  limit?: number
}>

export function MyEventsHorizontalList({
  variant = "horizontal",
  limit,
}: Props) {
  const [events, setEvents] = useState<UserEventResDto[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedTicket, setSelectedTicket] = useState<UserEventResDto | null>(
    null
  )
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()

  useEffect(() => {
    const fetchEvents = async () => {
      if (!isAuthenticated) {
        setLoading(false)
        return
      }
      try {
        const data =
          await apiService.userEvents.userEventControllerGetMyEventsV1()
        setEvents(data)
      } catch (error) {
        console.error("Failed to fetch user events:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchEvents()
  }, [isAuthenticated])

  if (loading) {
    if (variant === "grid") {
      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-lg font-semibold tracking-tight">
              Mes billets
            </h2>
          </div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
            {[1, 2, 3].map(i => (
              <div
                key={`skeleton-${i}`}
                className="w-full h-[100px] bg-muted/20 animate-pulse rounded-xl"
              />
            ))}
          </div>
        </div>
      )
    }

    return (
      <HorizontalList title="Mes billets">
        {[1, 2].map(i => (
          <div
            key={`skeleton-${i}`}
            className="min-w-[280px] w-[280px] h-[100px] bg-muted/20 animate-pulse rounded-xl snap-center"
          />
        ))}
      </HorizontalList>
    )
  }

  if (events.length === 0) return null

  const displayedEvents = limit ? events.slice(0, limit) : events

  if (variant === "grid") {
    return (
      <>
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-lg font-semibold tracking-tight">
              Mes billets
            </h2>
            <Button
              variant="ghost"
              size="sm"
              className="text-primary hover:text-primary/80 hover:bg-primary/10 -mr-2"
              onClick={() => navigate("/my-events")}
            >
              Voir tout <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
            {displayedEvents.map(userEvent => {
              const date = new Date(userEvent.event.startDate)
              return (
                <button
                  type="button"
                  key={userEvent.id}
                  className="w-full text-left bg-card rounded-xl p-4 flex items-center gap-4 border shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => setSelectedTicket(userEvent)}
                >
                  <div className="flex flex-col items-center justify-center bg-muted/50 rounded-lg w-16 h-16 shrink-0 border border-border/50">
                    <span className="text-xs font-medium text-muted-foreground uppercase">
                      {format(date, "EEE", { locale: fr })}
                    </span>
                    <span className="text-xl font-bold text-foreground">
                      {format(date, "dd")}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-base truncate mb-1">
                      {userEvent.event.title}
                    </h3>
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>{format(date, "HH:mm")}</span>
                    </div>
                  </div>
                  <div className="h-10 w-10 rounded-xl shrink-0 border border-primary/20 bg-primary/5 flex items-center justify-center text-primary">
                    <QrCode className="h-5 w-5" />
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Ticket Overlay */}
        {selectedTicket && (
          <div className="fixed inset-0 z-[100] bg-background flex flex-col animate-in slide-in-from-bottom duration-200 safe-area-pt">
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-xl font-bold">Mon Billet</h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSelectedTicket(null)}
              >
                <ArrowLeft className="h-6 w-6" />
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 flex flex-col items-center gap-8">
              <div className="text-center space-y-2 w-full">
                <h3 className="font-bold text-2xl leading-tight">
                  {selectedTicket.event.title}
                </h3>
                <div className="flex flex-col items-center gap-1.5 text-muted-foreground pt-2">
                  <p className="font-medium text-foreground text-lg">
                    {format(
                      new Date(selectedTicket.event.startDate),
                      "dd MMMM yyyy",
                      { locale: fr }
                    )}
                  </p>
                  <p>
                    {format(new Date(selectedTicket.event.startDate), "HH:mm")}
                  </p>
                  <div className="flex items-center gap-1.5 mt-1">
                    <MapPin className="h-4 w-4" />
                    <span>{selectedTicket.event.bar.address}</span>
                  </div>
                </div>
              </div>
              <div className="bg-white p-6 rounded-3xl shadow-xl border w-full max-w-sm aspect-square flex items-center justify-center relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary to-purple-600" />
                <QRCode
                  value={selectedTicket.qrcode}
                  size={300}
                  style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                  viewBox="0 0 256 256"
                />
              </div>
              <div className="text-center space-y-4 max-w-sm">
                <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-lg border border-border/50">
                  Présentez ce QR code à l'entrée de l'événement pour valider
                  votre présence.
                </p>
              </div>
              <div className="w-full max-w-sm space-y-3 mt-auto mb-4">
                <Button
                  variant="outline"
                  className="w-full h-12 text-lg border-primary/20 hover:bg-primary/5 hover:text-primary"
                  onClick={() => {
                    navigate(`/events/${selectedTicket.event.id}`)
                  }}
                >
                  Voir les détails de l'événement
                </Button>
              </div>
            </div>
            <div className="safe-area-pb" />
          </div>
        )}
      </>
    )
  }

  return (
    <>
      <HorizontalList
        title="Mes billets"
        onViewAll={() => navigate("/my-events")}
      >
        {displayedEvents.map(userEvent => {
          const date = new Date(userEvent.event.startDate)
          return (
            <button
              type="button"
              key={userEvent.id}
              className="min-w-[280px] w-[280px] text-left bg-card rounded-xl p-4 flex items-center gap-4 border shadow-sm hover:shadow-md transition-shadow cursor-pointer snap-center"
              onClick={() => setSelectedTicket(userEvent)}
            >
              {/* Date Box */}
              <div className="flex flex-col items-center justify-center bg-muted/50 rounded-lg w-16 h-16 shrink-0 border border-border/50">
                <span className="text-xs font-medium text-muted-foreground uppercase">
                  {format(date, "EEE", { locale: fr })}
                </span>
                <span className="text-xl font-bold text-foreground">
                  {format(date, "dd")}
                </span>
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-base truncate mb-1">
                  {userEvent.event.title}
                </h3>
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>{format(date, "HH:mm")}</span>
                </div>
              </div>

              {/* QR Icon */}
              <div className="h-10 w-10 rounded-xl shrink-0 border border-primary/20 bg-primary/5 flex items-center justify-center text-primary">
                <QrCode className="h-5 w-5" />
              </div>
            </button>
          )
        })}
      </HorizontalList>

      {/* Ticket Overlay */}
      {selectedTicket && (
        <div className="fixed inset-0 z-[100] bg-background flex flex-col animate-in slide-in-from-bottom duration-200 safe-area-pt">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b">
            <h2 className="text-xl font-bold">Mon Billet</h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSelectedTicket(null)}
            >
              <ArrowLeft className="h-6 w-6" />
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 flex flex-col items-center gap-8">
            {/* Event Info */}
            <div className="text-center space-y-2 w-full">
              <h3 className="font-bold text-2xl leading-tight">
                {selectedTicket.event.title}
              </h3>
              <div className="flex flex-col items-center gap-1.5 text-muted-foreground pt-2">
                <p className="font-medium text-foreground text-lg">
                  {format(
                    new Date(selectedTicket.event.startDate),
                    "dd MMMM yyyy",
                    { locale: fr }
                  )}
                </p>
                <p>
                  {format(new Date(selectedTicket.event.startDate), "HH:mm")}
                </p>
                <div className="flex items-center gap-1.5 mt-1">
                  <MapPin className="h-4 w-4" />
                  <span>{selectedTicket.event.bar.address}</span>
                </div>
              </div>
            </div>

            {/* QR Code Card */}
            <div className="bg-white p-6 rounded-3xl shadow-xl border w-full max-w-sm aspect-square flex items-center justify-center relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary to-purple-600" />
              <QRCode
                value={selectedTicket.qrcode}
                size={300}
                style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                viewBox={`0 0 256 256`}
              />
            </div>

            <div className="text-center space-y-4 max-w-sm">
              <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-lg border border-border/50">
                Présentez ce QR code à l'entrée de l'événement pour valider
                votre présence.
              </p>
            </div>

            {/* Actions */}
            <div className="w-full max-w-sm space-y-3 mt-auto mb-4">
              <Button
                variant="outline"
                className="w-full h-12 text-lg border-primary/20 hover:bg-primary/5 hover:text-primary"
                onClick={() => {
                  navigate(`/events/${selectedTicket.event.id}`)
                }}
              >
                Voir les détails de l'événement
              </Button>
            </div>
          </div>
          <div className="safe-area-pb" />
        </div>
      )}
    </>
  )
}
