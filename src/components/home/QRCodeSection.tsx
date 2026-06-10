import { QrCode } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useNavigate } from "react-router-dom"
import { useEffect, useState } from "react"
import { useAuth } from "@/hooks/useAuth"
import { apiService } from "@/services/api"

export function QRCodeSection() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const [count, setCount] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCount = async () => {
      if (!isAuthenticated) {
        setLoading(false)
        return
      }
      try {
        const res =
          await apiService.userEvents.userEventControllerCountUpcomingV1()
        const upcomingCount =
          typeof res === "number" ? res : (res as { count?: number }).count || 0
        setCount(upcomingCount)
      } catch (error) {
        console.error(error)
      } finally {
        setLoading(false)
      }
    }
    fetchCount()
  }, [isAuthenticated])

  if (loading || count <= 0) return null

  return (
    <Card className="overflow-hidden relative">
      <CardContent className="p-4 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-background flex items-center justify-center shadow-sm border border-primary/10">
            <QrCode className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Mes billets</h3>
            <p className="text-sm text-muted-foreground">
              {count} événements à venir
            </p>
          </div>
        </div>
        <Button
          size="sm"
          className="bg-black text-white hover:bg-black/90 shadow-sm w-24"
          onClick={() => navigate("/my-events")}
        >
          Voir
        </Button>
      </CardContent>
    </Card>
  )
}
