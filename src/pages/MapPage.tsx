import { useAuth } from "@/hooks/useAuth"
import { MapComponent } from "@/components/Map"
import bars from "@/mocks/bars_mocks"
import { motion } from "motion/react"


export default function MapPage() {
    const { isLoading } = useAuth()

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900 dark:border-gray-100"></div>
            </div>
        )
    }

    return (
        <div className="w-full h-full">
            <MapComponent bars={bars} className="h-full w-full" />
        </div>
    )
}