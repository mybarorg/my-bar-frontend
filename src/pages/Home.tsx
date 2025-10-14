import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/page-header"
import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"
import { BarsCarousel } from "@/components/BarsCarousel"
import bars from "@/mocks/bars_mocks"
import { EventsTabs } from "@/components/EventsTabs"
import { useNavigate } from "react-router-dom"

export default function Home() {
    const { isLoading } = useAuth()
    const navigate = useNavigate()

    const handleMapClick = () => {
        navigate('/map')
    }

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900 dark:border-gray-100"></div>
            </div>
        )
    }

    return (
        <div className="grid grid-cols-1 gap-4">
            <PageHeader className="p-0 pt-4 px-4">
                <div className="flex w-full items-center space-x-2">
                    <Input
                        type="text"
                        placeholder="Rechercher un bar, un événement..."
                        className="relative h-10"
                        endIcon={<Search className="h-4 w-4 absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />}
                    />

                </div>
            </PageHeader>
            <BarsCarousel bars={bars} />
            <div className="flex justify-center px-4 w-full">
                <button className="bg-blue-500 text-white p-2 rounded-md w-full" onClick={handleMapClick}>Map</button>
            </div>
            <EventsTabs />
            <EventsTabs />
            <EventsTabs />
            <EventsTabs />
        </div>
    )
}