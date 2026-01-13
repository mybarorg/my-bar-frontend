import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"
import { Star, Eye, TrendingUp, Phone, Mail, Globe } from "lucide-react"
import { BarResDto } from "@/api/models/BarResDto"

interface DashboardTabProps {
  bar: BarResDto
}

export function DashboardTab({ bar }: DashboardTabProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Note Moyenne</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{bar.rating || "N/A"}</div>
            <p className="text-xs text-muted-foreground">Note des clients</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Vues (Simulé)</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,234</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <TrendingUp className="h-3 w-3 text-green-500" />
              <span className="text-green-500">+12%</span>
              ce mois-ci
            </p>
          </CardContent>
        </Card>
        {/* Add more stats as needed */}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Détails actuels</CardTitle>
          <CardDescription>
            Informations visibles par les clients
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-3 rounded-lg border bg-card">
              <Phone className="h-5 w-5 text-muted-foreground" />
              <span className="text-sm">{bar.phone || "Non renseigné"}</span>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg border bg-card">
              <Mail className="h-5 w-5 text-muted-foreground" />
              <span className="text-sm">{bar.email || "Non renseigné"}</span>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg border bg-card">
              <Globe className="h-5 w-5 text-muted-foreground" />
              <span className="text-sm truncate">
                {bar.website || "Non renseigné"}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
