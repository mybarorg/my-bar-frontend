import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/page-header"
import { Search } from "@/components/Search"
import { BarsCarousel } from "@/components/BarsCarousel"
import bars from "@/mocks/bars_mocks"
import { EventsTabs } from "@/components/EventsTabs"
import { useNavigate } from "react-router-dom"
import { MapPin } from "lucide-react"
import { cn } from "@/lib/utils"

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
                <div className="flex w-full items-center gap-3">
                    <Search />
                    <button
                        onClick={handleMapClick}
                        className={cn(
                            "floating-search-button",
                            "h-12 w-12 rounded-xl",
                            "flex items-center justify-center",
                            "text-muted-foreground hover:text-foreground",
                            "hover:bg-muted/30 transition-all duration-200",
                            "focus:outline-none focus:ring-2 focus:ring-primary/20"
                        )}
                        aria-label="Ouvrir la carte"
                    >
                        <MapPin className="h-5 w-5" />
                    </button>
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