import {
  PageHeader,
  PageHeaderHeading,
  PageHeaderDescription,
} from "@/components/page-header"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/hooks/useAuth"
import { useNavigate } from "react-router-dom"

import { useEffect, useState } from "react"
import { apiService } from "@/services/api"
import { BarResDto } from "@/api/models/BarResDto"
import { Loader2 } from "lucide-react"

export default function MyBarsPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [bars, setBars] = useState<BarResDto[]>([])

  useEffect(() => {
    loadBars()
  }, [])

  const loadBars = async () => {
    try {
      const response = await apiService.bars.barControllerGetCurrentBarV1({
        limit: 100,
      })
      // The generated client might return the DTO directly or wrapping it.
      // Based on BarsService.ts: returns CancelablePromise<OffsetPaginatedDto>
      // OffsetPaginatedDto has data: T[]
      // We need to cast or access .data
      setBars((response.data as unknown as BarResDto[]) || [])
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mx-auto px-4 pb-24">
      <PageHeader>
        <PageHeaderHeading>Mes Bars</PageHeaderHeading>
        <PageHeaderDescription>
          Accédez à la gestion de vos établissements
        </PageHeaderDescription>
      </PageHeader>

      <div className="space-y-3 mt-6">
        {loading ? (
          <div className="flex justify-center p-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : bars.length > 0 ? (
          bars.map(bar => {
            // Try to find role in user profile if available
            const member = user?.barMembers?.find(m => m.barId === bar.id)
            const roleName = member?.role?.name

            return (
              <Card
                key={bar.id}
                className="cursor-pointer hover:bg-muted/50 transition-colors hover:shadow-md"
                onClick={() => navigate(`/my-bars/${bar.id}/manage`)}
              >
                <CardContent className="flex items-center justify-between p-4">
                  <span className="font-semibold">{bar.name}</span>
                  {roleName && <Badge variant="secondary">{roleName}</Badge>}
                </CardContent>
              </Card>
            )
          })
        ) : (
          <Card>
            <CardContent className="pt-6 text-center text-muted-foreground">
              Aucun bar associé à ce compte.
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
