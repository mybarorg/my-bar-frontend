import { GoogleMap } from "@capacitor/google-maps"
import { Bar } from "@/types/bar"
import { useEffect, useRef, useCallback, useState } from "react"
import { useGeolocation } from "@/hooks/useGeolocation"
import { MapBarCard } from "@/components/map/MapBarCard"
import { Clock, Beer, DollarSign, Star } from "lucide-react"
import { Button } from "@/components/ui/button"

interface MapProps {
    bars: Bar[]
    className: string
}

type ViewMode = 'rating' | 'price'

export function MapComponent({ bars }: MapProps) {
    const mapRef = useRef<HTMLDivElement>(null)
    const googleMapRef = useRef<GoogleMap | null>(null)
    const markerIdsRef = useRef<string[]>([])
    const markerBarMapRef = useRef<Map<string, Bar>>(new Map())

    const { position, getCurrentPosition } = useGeolocation()

    const [selectedBar, setSelectedBar] = useState<Bar | null>(null)
    const [filters, setFilters] = useState({
        onlyOpen: false,
        onlyHappyHour: false
    })
    const [viewMode, setViewMode] = useState<ViewMode>('rating')
    const [isMapReady, setIsMapReady] = useState(false)

    const getMarkerIcon = (bar: Bar, mode: ViewMode) => {
        let color = '#3b82f6' // default blue
        let text = ''
        let iconPath = ''

        if (mode === 'rating') {
            color = bar.rating >= 4.5 ? '#10b981' : bar.rating >= 4.0 ? '#f59e0b' : '#ef4444'
            text = bar.rating.toFixed(1).replace('.', ',')
            // Star icon path
            iconPath = "M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
        } else if (mode === 'price') {
            if (bar.price_level === 1) color = '#10b981' // $
            else if (bar.price_level === 2) color = '#f59e0b' // $$
            else if (bar.price_level === 3) color = '#ef4444' // $$$
            else color = '#9ca3af'

            // Deterministic price based on ID
            const price = 5 + (bar.id % 15)
            text = `${price}€`
            // Dollar icon path (simplified)
            iconPath = "M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z"
        }

        const svg = `
        <svg width="80" height="40" viewBox="0 0 80 40" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#000000" flood-opacity="0.3"/>
                </filter>
            </defs>
            <g filter="url(#shadow)">
                <!-- Main Pill Shape -->
                <path d="M20 0h40c11.05 0 20 8.95 20 20s-8.95 20-20 20H20C8.95 40 0 31.05 0 20S8.95 0 20 0z" fill="white"/>
                <!-- Bottom Pointer -->
                <path d="M35 38 L40 45 L45 38 Z" fill="white"/>
            </g>
            
            <!-- Icon Circle -->
            <circle cx="20" cy="20" r="14" fill="${color}"/>
            
            <!-- Icon -->
            <path d="${iconPath}" transform="translate(8, 8) scale(1)" fill="white"/>
            
            <!-- Text -->
            <text x="45" y="26" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#374151">${text}</text>
        </svg>
        `

        return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg)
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

    const isInitializingRef = useRef(false)

    const isMountedRef = useRef(true)

    useEffect(() => {
        isMountedRef.current = true
        return () => {
            isMountedRef.current = false
        }
    }, [])

    const initMap = useCallback(async () => {
        if (!mapRef.current || googleMapRef.current || isInitializingRef.current) return

        isInitializingRef.current = true

        try {
            let userPosition = position
            // Only fetch if we don't have it yet. 
            // NOTE: We don't want to block forever if getCurrentPosition fails or takes too long
            // But for now let's hope the new memoized hook helps.
            if (!userPosition) {
                userPosition = await getCurrentPosition()
            }

            if (!isMountedRef.current) return

            const center = {
                lat: userPosition?.latitude || 48.8566, // Default to Paris if no position
                lng: userPosition?.longitude || 2.3522
            }

            // Double check before creating
            if (googleMapRef.current) {
                isInitializingRef.current = false
                return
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
                    zoomControl: false,
                }
            })

            // If component unmounted during creation, destroy immediately
            if (!isMountedRef.current) {
                await newMap.destroy()
                return
            }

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
        } finally {
            isInitializingRef.current = false
        }
    }, [position, getCurrentPosition]) // Helper dep mostly just for closure freshness if needed, but ref guards logic

    useEffect(() => {
        initMap()

        // Cleanup function for when component unmounts
        return () => {
            if (googleMapRef.current) {
                googleMapRef.current.removeAllMapListeners()
                googleMapRef.current.destroy()
                googleMapRef.current = null
                setIsMapReady(false)
            }
        }
    }, [initMap])



    useEffect(() => {
        if (isMapReady) {
            updateMarkers()
        }
    }, [isMapReady, updateMarkers])

    return (
        <div className="w-full h-full">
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
    )
}
