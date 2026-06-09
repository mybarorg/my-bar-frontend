import { useParams, useNavigate } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"
import { useIsMobile } from "@/hooks/use-mobile"
import { MapComponent } from "@/components/Map"
import { AppHeader } from "@/components/app-header"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

export default function MapPage() {
  const { isLoading } = useAuth()
  const isMobile = useIsMobile()
  const navigate = useNavigate()
  const { barId } = useParams<{ barId: string }>()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900 dark:border-gray-100"></div>
      </div>
    )
  }

  return (
    <div className="w-full h-screen overflow-hidden">
      {!isMobile && <AppHeader />}
      <div
        className="w-full relative"
        style={{ height: isMobile ? "100vh" : "calc(100vh - 3.5rem)" }}
      >
        {isMobile && (
          <Button
            variant="secondary"
            size="icon"
            className="absolute top-3 left-3 z-20 rounded-full shadow-md bg-background/80 backdrop-blur-sm"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
        )}
        <MapComponent className="h-full w-full" initialBarId={barId} />
      </div>
    </div>
  )
}
