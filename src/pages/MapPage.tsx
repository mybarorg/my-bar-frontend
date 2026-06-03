import { useParams } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"
import { MapComponent } from "@/components/Map"

export default function MapPage() {
  const { isLoading } = useAuth()
  const { barId } = useParams<{ barId: string }>()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900 dark:border-gray-100"></div>
      </div>
    )
  }

  return (
    <div className="w-full h-screen">
      <MapComponent className="h-full w-full" initialBarId={barId} />
    </div>
  )
}
