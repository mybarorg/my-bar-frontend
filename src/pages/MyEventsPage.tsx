import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { ArrowLeft, Loader2, QrCode, Calendar, MapPin } from "lucide-react"
import { Button } from "@/components/ui/button"
import QRCode from "react-qr-code"
import { apiService } from "@/services/api"
import { UserEventResDto } from "@/api/models/UserEventResDto"
import { format } from "date-fns"
import { fr } from "date-fns/locale"
import { useIsMobile } from "@/hooks/use-mobile"

export default function MyEventsPage() {
  const navigate = useNavigate()
  const isMobile = useIsMobile()
  const [loading, setLoading] = useState(true)
  const [events, setEvents] = useState<UserEventResDto[]>([])
  const [page, setPage] = useState(1)
  const pageSize = 8
  const [selectedTicket, setSelectedTicket] = useState<UserEventResDto | null>(
    null
  )

  useEffect(() => {
    loadEvents()
  }, [])

  const loadEvents = async () => {
    try {
      const data =
        await apiService.userEvents.userEventControllerGetMyEventsV1()
      setEvents(data)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  const totalPages = Math.ceil(events.length / pageSize)
  const pageEvents = events.slice((page - 1) * pageSize, page * pageSize)

  const renderPagination = () => {
    if (totalPages <= 1) return null
    return (
      <div className="flex items-center justify-between pt-2">
        <Button
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => setPage(p => Math.max(1, p - 1))}
        >
          Précédent
        </Button>
        <span className="text-sm text-muted-foreground">
          {page} / {totalPages}
        </span>
        <Button
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => setPage(p => Math.min(totalPages, p + 1))}
        >
          Suivant
        </Button>
      </div>
    )
  }

  if (isMobile) {
    return (
      // MOBILE LAYOUT — unchanged
      <div className="flex flex-col min-h-screen bg-background safe-area-pt">
        {/* Header */}
        <div className="flex items-center gap-4 p-4 border-b bg-background/80 backdrop-blur-sm sticky top-0 z-10">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-6 w-6" />
          </Button>
          <h1 className="text-xl font-bold">Mes billets</h1>
        </div>

        {/* List */}
        <div className="flex-1 p-4 space-y-4">
          {events.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[50vh] text-center space-y-4">
              <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center">
                <QrCode className="h-8 w-8 text-muted-foreground" />
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold text-lg">Aucun billet</h3>
                <p className="text-muted-foreground max-w-xs mx-auto">
                  Vous n'avez pas encore de billets. Explorez les événements
                  pour en trouver !
                </p>
              </div>
              <Button onClick={() => navigate("/events")}>
                Voir les événements
              </Button>
            </div>
          ) : (
            pageEvents.map(evt => {
              const date = new Date(evt.event.startDate)
              return (
                <button
                  type="button"
                  key={evt.id}
                  className="w-full text-left bg-card rounded-xl p-4 flex items-center gap-4 border shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => setSelectedTicket(evt)}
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
                    <h3 className="font-bold text-lg truncate mb-1">
                      {evt.event.title}
                    </h3>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>{format(date, "HH:mm")}</span>
                    </div>
                  </div>

                  {/* QR Icon */}
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-12 w-12 rounded-xl shrink-0 border-primary/20 bg-primary/5 hover:bg-primary/10"
                    onClick={() => setSelectedTicket(evt)}
                  >
                    <QrCode className="h-6 w-6 text-primary" />
                  </Button>
                </button>
              )
            })
          )}
          {renderPagination()}
        </div>

        {/* Ticket Detail Full Screen View (Overlay) */}
        {selectedTicket && (
          <section className="fixed inset-0 z-[100] bg-background flex flex-col animate-in slide-in-from-bottom duration-200 safe-area-pt">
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
                      {
                        locale: fr,
                      }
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
          </section>
        )}
      </div>
    )
  }

  return (
    // DESKTOP LAYOUT
    <div className="flex-1 min-h-0 overflow-y-auto">
      <div className="max-w-3xl mx-auto px-4 md:px-8 pt-8 pb-12 space-y-6">
        <h1 className="text-2xl font-bold">Mes billets</h1>

        {events.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
            <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center">
              <QrCode className="h-8 w-8 text-muted-foreground" />
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-lg">Aucun billet</h3>
              <p className="text-muted-foreground max-w-xs mx-auto">
                Vous n'avez pas encore de billets. Explorez les événements pour
                en trouver !
              </p>
            </div>
            <Button onClick={() => navigate("/events")}>
              Voir les événements
            </Button>
          </div>
        ) : (
          <div className="grid gap-4">
            {pageEvents.map(evt => {
              const date = new Date(evt.event.startDate)
              return (
                <button
                  type="button"
                  key={evt.id}
                  className="w-full text-left bg-card rounded-xl p-4 flex items-center gap-4 border shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => setSelectedTicket(evt)}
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
                    <h3 className="font-bold text-lg truncate mb-1">
                      {evt.event.title}
                    </h3>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>{format(date, "HH:mm")}</span>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-12 w-12 rounded-xl shrink-0 border-primary/20 bg-primary/5 hover:bg-primary/10"
                    onClick={() => setSelectedTicket(evt)}
                  >
                    <QrCode className="h-6 w-6 text-primary" />
                  </Button>
                </button>
              )
            })}
            {renderPagination()}
          </div>
        )}
      </div>

      {/* Ticket Detail Overlay */}
      {selectedTicket && (
        <section className="fixed inset-0 z-[100] bg-background flex flex-col animate-in slide-in-from-bottom duration-200 safe-area-pt">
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
        </section>
      )}
    </div>
  )
}
