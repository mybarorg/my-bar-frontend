import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"
import { useIsMobile } from "@/hooks/use-mobile"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  ArrowLeft,
  LayoutDashboard,
  Settings,
  MapPin,
  Loader2,
  Image as ImageIcon,
  CalendarDays,
  Clock,
  Beer,
  Sparkles,
} from "lucide-react"
import { apiService } from "@/services/api"
import type { BarResDto } from "@/api/models/BarResDto"
import { toast } from "sonner"
import {
  PageHeaderHeading,
  PageHeaderDescription,
} from "@/components/page-header"

// Import Tabs
import { DashboardTab } from "./bar-management/tabs/DashboardTab"
import { SettingsTab } from "./bar-management/tabs/SettingsTab"
import { ImagesTab } from "./bar-management/tabs/ImagesTab"
import { EventsTab } from "./bar-management/tabs/EventsTab"
import { MenuTab } from "./bar-management/tabs/MenuTab"
import { SchedulesTab } from "./bar-management/tabs/SchedulesTab"
import { AmbiancesTab } from "./bar-management/tabs/AmbiancesTab"

export default function BarManagementPage() {
  const { barId } = useParams<{ barId: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const isMobile = useIsMobile()
  const [bar, setBar] = useState<BarResDto | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("dashboard")

  const fetchBar = async () => {
    if (!barId) return
    setIsLoading(true)
    try {
      const data = await apiService.bars.barControllerFindBarV1({ id: barId })
      setBar(data)
    } catch (error) {
      console.error("Failed to fetch bar", error)
      toast.error("Impossible de charger les informations du bar")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchBar()
  }, [barId])

  if (isLoading) {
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
          <h2 className="text-xl font-semibold mb-2">Bar non trouvé</h2>
          <Button onClick={() => navigate("/my-bars")}>
            Retour à mes bars
          </Button>
        </div>
      </div>
    )
  }

  const member = user?.barMembers?.find(m => m.barId === bar.id)
  const roleName = member?.role?.name

  const rootClass = isMobile
    ? "min-h-screen bg-background pb-24"
    : "flex-1 min-h-0 overflow-y-auto"

  return (
    <div className={rootClass}>
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="mb-8 flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <Button
              variant="ghost"
              className="mb-4 pl-0 hover:bg-transparent hover:text-primary"
              onClick={() => navigate("/my-bars")}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour à la liste
            </Button>
            <PageHeaderHeading className="flex items-center gap-3">
              {bar.name}
              {roleName && <Badge variant="secondary">{roleName}</Badge>}
            </PageHeaderHeading>
            <PageHeaderDescription className="mt-2 text-muted-foreground flex items-center gap-2">
              <MapPin className="h-4 w-4" /> {bar.address}
            </PageHeaderDescription>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => navigate(`/bar/${bar.id}`)}
            >
              Voir la page publique
            </Button>
          </div>
        </div>

        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="space-y-6"
        >
          <TabsList className="w-full overflow-x-auto justify-start flex-nowrap hide-scrollbar">
            <TabsTrigger value="dashboard" className="gap-2 shrink-0">
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="events" className="gap-2 shrink-0">
              <CalendarDays className="h-4 w-4" />
              Événements
            </TabsTrigger>
            <TabsTrigger value="menu" className="gap-2 shrink-0">
              <Beer className="h-4 w-4" />
              Carte
            </TabsTrigger>
            <TabsTrigger value="ambiances" className="gap-2 shrink-0">
              <Sparkles className="h-4 w-4" />
              Ambiances
            </TabsTrigger>
            <TabsTrigger value="schedules" className="gap-2 shrink-0">
              <Clock className="h-4 w-4" />
              Horaires
            </TabsTrigger>
            <TabsTrigger value="images" className="gap-2 shrink-0">
              <ImageIcon className="h-4 w-4" />
              Photos
            </TabsTrigger>
            <TabsTrigger value="settings" className="gap-2 shrink-0">
              <Settings className="h-4 w-4" />
              Paramètres
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard">
            <DashboardTab bar={bar} />
          </TabsContent>

          <TabsContent value="events">
            <EventsTab barId={bar.id} />
          </TabsContent>

          <TabsContent value="menu">
            <MenuTab barId={bar.id} />
          </TabsContent>

          <TabsContent value="ambiances">
            <AmbiancesTab barId={bar.id} />
          </TabsContent>

          <TabsContent value="schedules">
            <SchedulesTab barId={bar.id} />
          </TabsContent>

          <TabsContent value="images">
            <ImagesTab barId={bar.id} />
          </TabsContent>

          <TabsContent value="settings">
            <SettingsTab
              bar={bar}
              onBarUpdated={() => {
                fetchBar()
              }}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
