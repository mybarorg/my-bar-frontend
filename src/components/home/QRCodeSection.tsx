import { useState } from "react"
import { QrCode } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { UserTicketsOverlay } from "@/components/home/UserTicketsOverlay"

export function QRCodeSection() {
    const [showTickets, setShowTickets] = useState(false)

    return (
        <>
            <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20 overflow-hidden relative">
                <div className="absolute -right-6 -top-6 w-24 h-24 bg-primary/10 rounded-full blur-2xl" />
                <div className="absolute -left-6 -bottom-6 w-24 h-24 bg-primary/10 rounded-full blur-2xl" />

                <CardContent className="p-4 flex items-center justify-between relative z-10">
                    <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-xl bg-background flex items-center justify-center shadow-sm border border-primary/10">
                            <QrCode className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-foreground">Mes billets</h3>
                            <p className="text-sm text-muted-foreground">2 événements à venir</p>
                        </div>
                    </div>
                    <Button
                        variant="secondary"
                        size="sm"
                        className="bg-background/80 backdrop-blur-sm hover:bg-background shadow-sm"
                        onClick={() => setShowTickets(true)}
                    >
                        Voir
                    </Button>
                </CardContent>
            </Card>

            <UserTicketsOverlay isOpen={showTickets} onClose={() => setShowTickets(false)} />
        </>
    )
}
