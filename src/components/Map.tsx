import { useEffect, useState, useRef } from "react"
import { useGeolocation } from "@/hooks/useGeolocation"
import { MapBarCard } from "@/components/map/MapBarCard"
import { Clock, Beer, DollarSign, Star, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { APIProvider, Map, AdvancedMarker, MapCameraChangedEvent } from "@vis.gl/react-google-maps"
import { apiService } from "@/services/api"
import { BarResDto } from "@/api/models/BarResDto"

interface MapProps {
    className?: string
}

type ViewMode = 'rating' | 'price'

export function MapComponent({ className }: MapProps) {
    const { position, getCurrentPosition } = useGeolocation()
    const [selectedBar, setSelectedBar] = useState<BarResDto | null>(null)
    const [filters, setFilters] = useState({
        onlyOpen: false,
        onlyHappyHour: false
    })
    const [viewMode, setViewMode] = useState<ViewMode>('rating')
    // We use a local state for bars to support fetching updates
    // We can merge initialBars (if we want to keep them) or just replace them.
    // For a map explorer, usually you view what's in the viewport.
    const [displayedBars, setDisplayedBars] = useState<Array<BarResDto>>([])
    const [isLoading, setIsLoading] = useState(false)


    const defaultCenter = { lat: 49.894, lng: 2.295 } // Amiens
    const [center, setCenter] = useState(defaultCenter)

    // Debounce ref
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const requestIdRef = useRef<number>(0)

    useEffect(() => {
        const initLocation = async () => {
            const pos = await getCurrentPosition()
            if (pos) {
                setCenter({ lat: pos.latitude, lng: pos.longitude })
            }
        }
        initLocation()
    }, [getCurrentPosition])

    // Filter bars
    const filteredBars = displayedBars.filter(bar => {
        // Handle different bar shapes if necessary. BarResDto vs Bar. 
        // BarResDto might not have happy_hour or is_open fields populated fully if specific logic is needed, 
        // but let's assume common fields or check existence.
        // Assuming BarResDto has is_open, happy_hour? 
        // BarResDto has: id, name, address, etc. It might NOT have is_open/happy_hour unless joined.
        // The previous mock 'Bar' had them.
        // Let's check safely.
        const b = bar as BarResDto // Quick access for optional properties
        if (filters.onlyOpen && b.is_open === false) return false
        if (filters.onlyHappyHour && !b.is_happy_hour) return false
        return true
    })

    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || 'YOUR_API_KEY'
    const mapId = "e939f1d1a7309d516cdf334c"

    const fetchBarsInBounds = async (bounds: google.maps.LatLngBoundsLiteral) => {
        const currentId = requestIdRef.current + 1
        requestIdRef.current = currentId

        setIsLoading(true)
        try {
            const north = bounds.north
            const south = bounds.south
            const east = bounds.east
            const west = bounds.west

            const fetchedBars = await apiService.getBarsInBounds(north, west, south, east)

            // Avoid race conditions: only update if this is still the latest request
            if (requestIdRef.current === currentId) {
                setDisplayedBars(fetchedBars)
            }
        } catch (error) {
            console.error("Failed to fetch bars in bounds", error)
        } finally {
            if (requestIdRef.current === currentId) {
                setIsLoading(false)
            }
        }
    }

    const handleCameraChanged = (ev: MapCameraChangedEvent) => {
        setCenter(ev.detail.center)

        // Bounds are available in detail.bounds
        const bounds = ev.detail.bounds

        if (ev.detail.zoom > 13) {
            // Debounce the API call
            if (timeoutRef.current) clearTimeout(timeoutRef.current)

            timeoutRef.current = setTimeout(() => {
                console.log('testttt')
                fetchBarsInBounds(bounds)
            }, 500) // 500ms debounce
        }
    }

    return (
        <APIProvider apiKey={apiKey}>
            <div className={`relative ${className}`}>
                <Map
                    defaultCenter={defaultCenter}
                    center={center}
                    defaultZoom={13}
                    mapId={mapId}
                    gestureHandling={'greedy'}
                    disableDefaultUI={true}
                    className="w-full h-full"
                    onCameraChanged={handleCameraChanged}
                    onBoundsChanged={handleCameraChanged}
                    onClick={() => setSelectedBar(null)}
                >
                    {/* User Location Marker */}
                    {position && (
                        <AdvancedMarker position={{ lat: position.latitude, lng: position.longitude }}>
                            <svg width="25" height="41" viewBox="0 0 25 41" xmlns="http://www.w3.org/2000/svg">
                                <path d="M12.5 0C5.6 0 0 5.6 0 12.5c0 12.5 12.5 28.5 12.5 28.5s12.5-16 12.5-28.5C25 5.6 19.4 0 12.5 0z" fill="#3b82f6" />
                                <circle cx="12.5" cy="12.5" r="8" fill="white" />
                                <circle cx="12.5" cy="12.5" r="4" fill="#3b82f6" />
                            </svg>
                        </AdvancedMarker>
                    )}

                    {/* Bar Markers */}
                    {filteredBars.map(bar => {
                        // Handle coordinates structure diffs
                        // Bar (Mock): coordinates: { lat, lng }
                        // BarResDto: latitude, longitude (number)
                        const lat = bar.latitude
                        const lng = bar.longitude

                        if (!lat || !lng) return null

                        return (
                            <AdvancedMarker
                                key={bar.id}
                                position={{ lat, lng }}
                                onClick={() => setSelectedBar(bar)}
                                zIndex={selectedBar?.id === bar.id ? 10 : 1}
                            >
                                <BarMarker bar={bar} viewMode={viewMode} isActive={selectedBar?.id === bar.id} />
                            </AdvancedMarker>
                        )
                    })}
                </Map>

                {/* Loading Indicator */}
                {isLoading && (
                    <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-background/80 backdrop-blur px-3 py-1 rounded-full shadow-md z-20 flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin text-primary" />
                        <span className="text-xs font-medium">Recherche...</span>
                    </div>
                )}

                {/* Top Controls: Filters & Modes */}
                <div className="absolute left-4 right-4 top-[calc(1rem+env(safe-area-inset-top))] flex flex-col gap-2 z-10 pointer-events-none">
                    {/* Filters Row */}
                    <div className="flex gap-2 overflow-x-auto pb-1 pointer-events-auto no-scrollbar">
                        <Button
                            size="sm"
                            variant={filters.onlyOpen ? "default" : "secondary"}
                            className="rounded-full shadow-md text-xs h-8"
                            onClick={() => setFilters(prev => ({ ...prev, onlyOpen: !prev.onlyOpen }))}
                        >
                            <Clock className="w-3 h-3 mr-1.5" />
                            Ouvert
                        </Button>
                        <Button
                            size="sm"
                            variant={filters.onlyHappyHour ? "default" : "secondary"}
                            className="rounded-full shadow-md text-xs h-8"
                            onClick={() => setFilters(prev => ({ ...prev, onlyHappyHour: !prev.onlyHappyHour }))}
                        >
                            <Beer className="w-3 h-3 mr-1.5" />
                            Happy Hour
                        </Button>
                    </div>

                    {/* View Mode Row */}
                    <div className="flex justify-end pointer-events-auto">
                        <div className="bg-background/90 backdrop-blur rounded-lg shadow-md p-1 flex gap-1">
                            <Button
                                size="icon"
                                variant={viewMode === 'rating' ? "default" : "ghost"}
                                className="h-8 w-8 rounded-md"
                                onClick={() => setViewMode('rating')}
                                title="Statut"
                            >
                                <Star className="w-4 h-4" />
                            </Button>
                            <Button
                                size="icon"
                                variant={viewMode === 'price' ? "default" : "ghost"}
                                className="h-8 w-8 rounded-md"
                                onClick={() => setViewMode('price')}
                                title="Prix"
                            >
                                <DollarSign className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Bottom Card Overlay */}
                {selectedBar && (
                    <MapBarCard
                        bar={selectedBar}
                        onClose={() => setSelectedBar(null)}
                    />
                )}
            </div>
        </APIProvider>
    )
}

// Sub-component for rendering the marker SVG
function BarMarker({ bar, viewMode, isActive }: { bar: BarResDto, viewMode: ViewMode, isActive: boolean }) {
    let color = '#3b82f6' // default blue
    let text = ''
    let IconPath = null

    // Safety checks for properties
    const rating = bar.rating ?? 0 // use later bar.rating
    const priceLevel = 1 ?? 1
    const isOpen = bar.is_open ?? true // Default to true or check hours if needed
    const id = bar.id

    if (viewMode === 'rating') {
        color = rating >= 4.5 ? '#10b981' : rating >= 4.0 ? '#f59e0b' : '#ef4444'
        text = rating.toFixed(1).replace('.', ',')
        IconPath = <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" fill="white" />
    } else if (viewMode === 'price') {
        if (priceLevel === 1) color = '#10b981' // $
        else if (priceLevel === 2) color = '#f59e0b' // $$
        else if (priceLevel === 3) color = '#ef4444' // $$$
        else color = '#9ca3af'

        // Deterministic price calculation based on ID if not available
        const idVal = typeof id === 'number' ? id : (id || '').toString().split('').reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0)
        const price = 5 + (idVal % 15)
        text = `${price}€`
        IconPath = (
            <path d="M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z" fill="white" />
        )
    }

    // Scale up if active
    const scale = isActive ? 1.2 : 1.0
    const transform = `scale(${scale})`

    return (
        <div style={{ transform, transition: 'transform 0.2s' }}>
            <svg width="80" height="45" viewBox="0 0 80 45" xmlns="http://www.w3.org/2000/svg" style={{ filter: 'drop-shadow(0px 2px 2px rgba(0,0,0,0.3))' }}>
                <g>
                    {/* Main Pill Shape */}
                    <path d="M20 0h40c11.05 0 20 8.95 20 20s-8.95 20-20 20H20C8.95 40 0 31.05 0 20S8.95 0 20 0z" fill="white" />
                    {/* Bottom Pointer */}
                    <path d="M35 38 L40 45 L45 38 Z" fill="white" />
                </g>

                {/* Icon Circle */}
                <circle cx="20" cy="20" r="14" fill={color} />

                {/* Icon */}
                <g transform="translate(8, 8)">
                    {IconPath}
                </g>

                {/* Text */}
                <text x="45" y="26" fontFamily="Arial, sans-serif" fontSize="16" fontWeight="bold" fill="#374151">{text}</text>
            </svg>
            {isOpen ? (
                <div className="absolute top-0 right-2 w-3 h-3 bg-green-500 rounded-full border-2 border-white" title="Ouvert" />
            ) : (
                <div className="absolute top-0 right-2 w-3 h-3 bg-red-500 rounded-full border-2 border-white" title="Fermé" />
            )}
        </div>
    )
}
