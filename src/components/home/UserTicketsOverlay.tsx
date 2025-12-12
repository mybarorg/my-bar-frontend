import { useState } from "react"
import { X, QrCode } from "lucide-react"
import { Button } from "@/components/ui/button"
import QRCode from "react-qr-code"
import { useNavigate } from "react-router-dom"

interface UserTicket {
    id: number
    eventId: number
    title: string
    date: string // e.g. "2024-10-28"
    time: string
    day: string // "Ven"
    dayNum: string // "28"
}

const mockTickets: UserTicket[] = [
    {
        id: 1,
        eventId: 1,
        title: "Soirée Halloween",
        date: "2024-10-28",
        time: "20h - 23h",
        day: "Ven",
        dayNum: "28"
    },
    {
        id: 2,
        eventId: 2,
        title: "Concert Jazz",
        date: "2024-11-02",
        time: "19h - 22h",
        day: "Sam",
        dayNum: "02"
    }
]

interface UserTicketsOverlayProps {
    isOpen: boolean
    onClose: () => void
}

export function UserTicketsOverlay({ isOpen, onClose }: UserTicketsOverlayProps) {
    const [selectedTicket, setSelectedTicket] = useState<UserTicket | null>(null)
    const navigate = useNavigate()

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-[100] bg-background flex flex-col safe-area-pt">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b">
                <h2 className="text-xl font-bold">Mes billets</h2>
                <Button variant="ghost" size="icon" onClick={onClose}>
                    <X className="h-6 w-6" />
                </Button>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-muted/10">
                {mockTickets.map((ticket) => (
                    <div key={ticket.id} className="bg-card rounded-xl p-4 flex items-center gap-4 border shadow-sm">
                        {/* Date Box */}
                        <div className="flex flex-col items-center justify-center bg-muted/50 rounded-lg w-16 h-16 shrink-0">
                            <span className="text-xs font-medium text-muted-foreground uppercase">{ticket.day}</span>
                            <span className="text-xl font-bold text-foreground">{ticket.dayNum}</span>
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-lg truncate">{ticket.title}</h3>
                            <p className="text-sm text-muted-foreground">{ticket.time}</p>
                        </div>

                        {/* QR Icon */}
                        <Button
                            variant="outline"
                            size="icon"
                            className="h-12 w-12 rounded-xl shrink-0 border-primary/20 bg-primary/5 hover:bg-primary/10"
                            onClick={() => setSelectedTicket(ticket)}
                        >
                            <QrCode className="h-6 w-6 text-primary" />
                        </Button>
                    </div>
                ))}
            </div>

            {/* Footer area if needed, or just safe area spacing */}
            <div className="safe-area-pb" />

            {/* Ticket Detail Full Screen View */}
            {selectedTicket && (
                <div className="fixed inset-0 z-[110] bg-background flex flex-col animate-in slide-in-from-bottom duration-200 safe-area-pt">
                    {/* Header */}
                    <div className="flex items-center justify-between p-4 border-b">
                        <h2 className="text-xl font-bold">Mon Billet</h2>
                        <Button variant="ghost" size="icon" onClick={() => setSelectedTicket(null)}>
                            <X className="h-6 w-6" />
                        </Button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-6 flex flex-col items-center gap-8">
                        {/* Event Info */}
                        <div className="text-center space-y-2">
                            <h3 className="font-bold text-2xl">{selectedTicket.title}</h3>
                            <p className="text-muted-foreground text-lg">{selectedTicket.date} • {selectedTicket.time}</p>
                        </div>

                        {/* QR Code Card */}
                        <div className="bg-white p-4 rounded-3xl shadow-lg border w-full max-w-sm aspect-square flex items-center justify-center">
                            <QRCode
                                value={selectedTicket.title}
                                size={300}
                                style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                                viewBox={`0 0 256 256`}
                            />
                        </div>

                        <p className="text-sm text-center text-muted-foreground">
                            Présentez ce QR code à l'entrée de l'événement.
                        </p>

                        {/* Actions */}
                        <div className="w-full max-w-sm space-y-3 mt-auto mb-4">
                            <Button
                                variant="outline"
                                className="w-full h-12 text-lg border-primary/20 hover:bg-primary/5"
                                onClick={() => {
                                    // Assuming navigating to event details
                                    navigate(`/events/${selectedTicket.eventId}`) // Using navigate hook
                                    onClose() // Close the tickets overlay
                                }}
                            >
                                Voir description et règles
                            </Button>

                            <Button
                                variant="destructive"
                                className="w-full h-12 text-lg"
                                onClick={() => {
                                    alert("Désinscription effectuée")
                                    setSelectedTicket(null)
                                }}
                            >
                                Se désinscrire
                            </Button>
                        </div>
                    </div>

                    <div className="safe-area-pb" />
                </div>
            )}
        </div>
    )
}
