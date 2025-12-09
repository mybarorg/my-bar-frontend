import { GoogleMap } from "@capacitor/google-maps"
import { Bar } from "@/types/bar"
import { useEffect, useRef, useCallback, useState } from "react"
import { useGeolocation } from "@/hooks/useGeolocation"
import { MapBarCard } from "@/components/map/MapBarCard"
import { Clock, Beer, DollarSign, Layers, Star } from "lucide-react"
import { Button } from "@/components/ui/button"

interface MapProps {
    bars: Bar[]
    className: string
}

type ViewMode = 'status' | 'price' | 'happyHour'

export function MapComponent({ bars }: MapProps) {
    const mapRef = useRef<HTMLDivElement>(null)
    const googleMapRef = useRef<GoogleMap | null>(null)
    const markerIdsRef = useRef<string[]>([])
    const markerBarMapRef = useRef<Map<string, Bar>>(new Map())

    const { position, loading, error, permissionStatus, getCurrentPosition } = useGeolocation()

    const [selectedBar, setSelectedBar] = useState<Bar | null>(null)
    const [filters, setFilters] = useState({
        onlyOpen: false,
        onlyHappyHour: false
    })
    const [viewMode, setViewMode] = useState<ViewMode>('status')
    const [isMapReady, setIsMapReady] = useState(false)

    const getMarkerIcon = (bar: Bar, mode: ViewMode) => {
        let color = '#9ca3af' // default gray

        if (mode === 'status') {
            color = bar.is_open ? '#10b981' : '#ef4444'
        } else if (mode === 'price') {
            if (bar.price_level === 1) color = '#10b981' // $
            else if (bar.price_level === 2) color = '#f59e0b' // $$
            else if (bar.price_level === 3) color = '#ef4444' // $$$
            else color = '#9ca3af'
        } else if (mode === 'happyHour') {
            color = bar.happy_hour ? '#8b5cf6' : '#9ca3af'
        }

        return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`
            <svg width="30" height="46" viewBox="0 0 25 41" xmlns="http://www.w3.org/2000/svg">
                <path d="M12.5 0C5.6 0 0 5.6 0 12.5c0 12.5 12.5 28.5 12.5 28.5s12.5-16 12.5-28.5C25 5.6 19.4 0 12.5 0z" fill="${color}"/>
                <circle cx="12.5" cy="12.5" r="8" fill="white"/>
                <circle cx="12.5" cy="12.5" r="4" fill="${color}"/>
            </svg>
        `)
    }

    const updateMarkers = useCallback(async () => {
        const map = googleMapRef.current
        if (!map) return

        // Clear existing markers
        if (markerIdsRef.current.length > 0) {
            try {
                await map.removeMarkers(markerIdsRef.current)
            } catch (e) {
                console.warn("Error removing markers", e)
            }
            markerIdsRef.current = []
            markerBarMapRef.current.clear()
        }

        // Filter bars
        const filteredBars = bars.filter(bar => {
            if (filters.onlyOpen && !bar.is_open) return false
            if (filters.onlyHappyHour && !bar.happy_hour) return false
            return true
        })

        // Add new markers
        const newIds: string[] = []
        for (const bar of filteredBars) {
            try {
                const markerId = await map.addMarker({
                    coordinate: {
                        lat: bar.coordinates.lat,
                        lng: bar.coordinates.lng
                    },
                    title: bar.name,
                    snippet: bar.is_open ? "Ouvert" : "Fermé",
                    iconUrl: getMarkerIcon(bar, viewMode)
                })
                newIds.push(markerId)
                markerBarMapRef.current.set(markerId, bar)
            } catch (e) {
                console.warn(`Error adding marker for ${bar.name}`, e)
            }
        }
        markerIdsRef.current = newIds
    }, [bars, filters, viewMode])

    const initMap = useCallback(async () => {
        if (!mapRef.current || googleMapRef.current) return

        try {
            let userPosition = position
            if (!userPosition) {
                userPosition = await getCurrentPosition()
            }

            const center = {
                lat: userPosition?.latitude || 48.8566, // Default to Paris if no position
                lng: userPosition?.longitude || 2.3522
            }

            const newMap = await GoogleMap.create({
                id: 'my-map',
                element: mapRef.current,
                apiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || 'YOUR_API_KEY',
                forceCreate: true,
                config: {
                    center,
                    zoom: 14,
                    androidMapId: 'e939f1d1a7309d51f25003de',
                    iOSMapId: 'e939f1d1a7309d513a7805ca',
                    mapId: 'e939f1d1a7309d516cdf334c',
                    cameraControl: false,
                    fullscreenControl: false,
                    mapTypeControl: false,
                    streetViewControl: false,
                    zoomControl: false, // We want custom or gesture only
                }
            })

            googleMapRef.current = newMap

            await newMap.setOnMarkerClickListener((event) => {
                const bar = markerBarMapRef.current.get(event.markerId)
                if (bar) {
                    setSelectedBar(bar)
                }
            })

            await newMap.setOnMapClickListener(() => {
                setSelectedBar(null)
            })

            // Add user location marker
            if (userPosition) {
                await newMap.addMarker({
                    coordinate: {
                        lat: userPosition.latitude,
                        lng: userPosition.longitude
                    },
                    title: "Vous êtes ici",
                    iconUrl: "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`
                        <svg width="25" height="41" viewBox="0 0 25 41" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12.5 0C5.6 0 0 5.6 0 12.5c0 12.5 12.5 28.5 12.5 28.5s12.5-16 12.5-28.5C25 5.6 19.4 0 12.5 0z" fill="#3b82f6"/>
                            <circle cx="12.5" cy="12.5" r="8" fill="white"/>
                            <circle cx="12.5" cy="12.5" r="4" fill="#3b82f6"/>
                        </svg>
                    `)
                })
            }

            setIsMapReady(true)
        } catch (error) {
            console.error('Error initializing map:', error)
        }
    }, [position, getCurrentPosition])

    useEffect(() => {
        initMap()
    }, [initMap])

    useEffect(() => {
        if (isMapReady) {
            updateMarkers()
        }
    }, [isMapReady, updateMarkers])

    // Error state
    if (permissionStatus === 'denied' || error) {
        return (
            <div className="w-full h-full flex items-center justify-center bg-gray-100 rounded-lg">
                <div className="text-center p-6">
                    <div className="text-red-500 text-6xl mb-4">📍</div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">Géolocalisation indisponible</h3>
                    <p className="text-gray-600 mb-4">{error || 'Activez la géolocalisation pour voir la carte.'}</p>
                    <button onClick={() => getCurrentPosition()} className="bg-blue-500 text-white px-4 py-2 rounded-lg">Réessayer</button>
                </div>
            </div>
        )
    }

    if (loading && !googleMapRef.current) {
        return (
            <div className="w-full h-full flex items-center justify-center bg-gray-100 rounded-lg">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
        )
    }

    return (
        <div className="relative w-full h-full">
            {/* Map Container */}
            {/* @ts-expect-error - capacitor-google-map is a custom element */}
            <capacitor-google-map
                ref={mapRef}
                style={{
                    display: 'inline-block',
                    width: '100%',
                    height: '100%'
                }}
            />

            {/* Top Controls: Filters & Modes */}
            <div className="absolute top-4 left-4 right-4 flex flex-col gap-2 z-10 pointer-events-none">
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
                            variant={viewMode === 'status' ? "default" : "ghost"}
                            className="h-8 w-8 rounded-md"
                            onClick={() => setViewMode('status')}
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
                        <Button
                            size="icon"
                            variant={viewMode === 'happyHour' ? "default" : "ghost"}
                            className="h-8 w-8 rounded-md"
                            onClick={() => setViewMode('happyHour')}
                            title="Happy Hour Mode"
                        >
                            <Beer className="w-4 h-4" />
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
    )
}
