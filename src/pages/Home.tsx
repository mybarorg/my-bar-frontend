import { useEffect, useState } from "react"
import { useAuth } from "@/hooks/useAuth"
import { apiService } from "@/services/api"
import { Search } from "@/components/Search"
import { CategorySection } from "@/components/home/CategorySection"
import { QuickFilters } from "@/components/home/QuickFilters"
import { HorizontalList } from "@/components/home/HorizontalList"
import { BarCard } from "@/components/BarCard"
import { EventCard } from "@/components/home/EventCard"
import { QRCodeSection } from "@/components/home/QRCodeSection"
import { Bar } from "@/types/bar"
import { Event } from "@/types/event"
import { useNavigate } from "react-router-dom"

// Mock Data
const mockBars: Bar[] = [
    {
        id: 1,
        name: "Le Baobar",
        address: "1 rue de la Paix, Amiens",
        rating: 4.5,
        image: "https://images.unsplash.com/photo-1514933651103-005eec06c04b?q=80&w=1974&auto=format&fit=crop",
        is_open: true,
        specialties: ["Bières", "Cocktails"],
        coordinates: { lat: 49.894, lng: 2.295 }
    },
    {
        id: 2,
        name: "L'Adress",
        address: "15 rue des Jacobins, Amiens",
        rating: 4.2,
        image: "https://images.unsplash.com/photo-1470337458703-46ad1756a187?q=80&w=2069&auto=format&fit=crop",
        is_open: true,
        specialties: ["Vins", "Planches"],
        coordinates: { lat: 49.892, lng: 2.299 }
    },
    {
        id: 3,
        name: "My Pub",
        address: "5 rue de la République, Amiens",
        rating: 4.8,
        image: "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?q=80&w=1974&auto=format&fit=crop",
        is_open: false,
        specialties: ["Pub", "Sport"],
        coordinates: { lat: 49.891, lng: 2.293 }
    }
]

const mockEvents: Event[] = [
    {
        id: 1,
        title: "Soirée Jazz & Wine",
        barName: "L'Adress",
        date: "2024-12-15",
        time: "20:00",
        image: "https://images.unsplash.com/photo-1514525253440-b393452e3383?q=80&w=2000&auto=format&fit=crop",
        tag: "Prochainement",
        description: "Une soirée détente avec jazz live.",
        startTime: "20:00",
        barId: 2,
        type: "Concert",
        location: "Amiens"
    },
    {
        id: 2,
        title: "Happy Hour Étudiant",
        barName: "Le Baobar",
        date: "2024-12-12",
        time: "18:00",
        image: "https://images.unsplash.com/photo-1575444758702-4a6b9222336e?q=80&w=2070&auto=format&fit=crop",
        tag: "Liké",
        description: "Prix réduits pour les étudiants.",
        startTime: "18:00",
        barId: 1,
        type: "Soirée",
        location: "Amiens"
    },
    {
        id: 3,
        title: "Match PSG - OM",
        barName: "My Pub",
        date: "2024-12-20",
        time: "21:00",
        image: "https://images.unsplash.com/photo-1518091043644-c1d4457512c6?q=80&w=1931&auto=format&fit=crop",
        tag: "Sport",
        description: "Diffusion du match sur écran géant.",
        startTime: "21:00",
        barId: 3,
        type: "Sport",
        location: "Amiens"
    }
]

export default function Home() {
    const { isLoading: authLoading } = useAuth()
    const navigate = useNavigate()
    const [upcomingCount, setUpcomingCount] = useState(0)
    const [loadingCount, setLoadingCount] = useState(true)
    const { isAuthenticated } = useAuth()


    useEffect(() => {
        const fetchCount = async () => {
            try {
                if (!isAuthenticated) {
                    return
                }
                const count = await apiService.countMyUpcomingEvents()
                setUpcomingCount(count)
            } catch (error) {
                console.error(error)
            } finally {
                setLoadingCount(false)
            }
        }
        fetchCount()
    }, [])

    if (authLoading || loadingCount) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
            </div>
        )
    }

    return (
        <div className="flex flex-col gap-6 pb-24 pt-4 px-4 max-w-md mx-auto w-full">
            {/* 1. Search Bar */}
            <div className="sticky top-0 z-20 bg-background/80 backdrop-blur-md py-2 -mx-4 px-4">
                <Search
                    placeholder="Bar, ville, ambiance..."
                    className="shadow-sm"
                    readOnly
                    onClick={() => navigate('/search')}
                />
            </div>

            {/* 2. Categories */}
            <CategorySection />

            {/* 3. Quick Filters */}
            <QuickFilters onFilterClick={(id) => console.log("Filter clicked:", id)} />

            {/* 4. Horizontal Lists - Bars */}
            <HorizontalList
                title="Bars à proximité"
                onViewAll={() => navigate('/map')}
            >
                {mockBars.map((bar) => (
                    <div key={bar.id} className="min-w-[280px] w-[280px] snap-center">
                        <BarCard bar={bar} onClick={() => navigate(`/bar/${bar.id}`)} />
                    </div>
                ))}
            </HorizontalList>

            {/* 4. QR Code Section - Only show if there are upcoming events */}
            {upcomingCount > 0 && <QRCodeSection count={upcomingCount} />}

            {/* 5. Events Section */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold tracking-tight">Événements à ne pas manquer</h2>
                    <span className="text-xs text-muted-foreground cursor-pointer hover:text-primary">Voir tout</span>
                </div>

                <div className="space-y-4">
                    {/* Featured Event (First one large) */}
                    <div className="w-full">
                        <EventCard event={mockEvents[0]} onClick={() => navigate(`/events/${mockEvents[0].id}`)} />
                    </div>

                    {/* Horizontal List for other events */}
                    <HorizontalList title="Prochainement">
                        {mockEvents.slice(1).map((event) => (
                            <EventCard key={event.id} event={event} onClick={() => navigate(`/events/${event.id}`)} />
                        ))}
                    </HorizontalList>
                </div>
            </div>

            {/* 6. Another Bar List (e.g., Recently Viewed or Suggestions) */}
            <HorizontalList title="Recommandés pour vous">
                {mockBars.slice().reverse().map((bar) => (
                    <div key={`rec-${bar.id}`} className="min-w-[280px] w-[280px] snap-center">
                        <BarCard bar={bar} onClick={() => navigate(`/bar/${bar.id}`)} />
                    </div>
                ))}
            </HorizontalList>
        </div>
    )
}