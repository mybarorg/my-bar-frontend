import { GoogleMap } from "@capacitor/google-maps"
// import { Geolocation } from "@capacitor/geolocation"
import { Bar } from "@/types/bar"
import { useEffect, useRef, useCallback } from "react"

interface MapProps {
    bars: Bar[]
    className: string
}

export function MapComponent({ bars, className = "" }: MapProps) {
    const mapRef = useRef<HTMLDivElement>(null)

    const createMap = useCallback(async () => {
        if (!mapRef.current) return

        try {
            const newMap = await GoogleMap.create({
                id: 'my-map',
                element: mapRef.current,
                apiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || 'YOUR_API_KEY',
                forceCreate: true,
                language: 'fr',
                region: 'FR',
                config: {
                    androidMapId: 'e939f1d1a7309d51f25003de',
                    iOSMapId: 'e939f1d1a7309d513a7805ca',
                    mapId: 'e939f1d1a7309d516cdf334c',
                    cameraControl: false,
                    fullscreenControl: false,
                    mapTypeControl: false,
                    center: {
                        lat: 48.8566,
                        lng: 2.3522
                    },
                    zoom: 13
                }
            })


            for (const bar of bars) {
                try {
                    await newMap.addMarker({
                        coordinate: {
                            lat: bar.coordinates.lat,
                            lng: bar.coordinates.lng
                        },
                        title: bar.name,
                        snippet: `${bar.address} - ${bar.is_open ? "Ouvert" : "Fermé"}`,
                        iconUrl: bar.is_open
                            ? "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`
                                <svg width="25" height="41" viewBox="0 0 25 41" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M12.5 0C5.6 0 0 5.6 0 12.5c0 12.5 12.5 28.5 12.5 28.5s12.5-16 12.5-28.5C25 5.6 19.4 0 12.5 0z" fill="#10b981"/>
                                    <circle cx="12.5" cy="12.5" r="8" fill="white"/>
                                    <circle cx="12.5" cy="10" r="3" fill="#10b981"/>
                                    <rect x="10" y="12" width="5" height="3" rx="1" fill="#10b981"/>
                                </svg>
                            `)
                            : "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`
                                <svg width="25" height="41" viewBox="0 0 25 41" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M12.5 0C5.6 0 0 5.6 0 12.5c0 12.5 12.5 28.5 12.5 28.5s12.5-16 12.5-28.5C25 5.6 19.4 0 12.5 0z" fill="#ef4444"/>
                                    <circle cx="12.5" cy="12.5" r="8" fill="white"/>
                                    <circle cx="12.5" cy="10" r="3" fill="#ef4444"/>
                                    <rect x="10" y="12" width="5" height="3" rx="1" fill="#ef4444"/>
                                </svg>
                            `)
                    })
                } catch (markerError) {
                    console.warn(`Erreur lors de l'ajout du marqueur pour ${bar.name}:`, markerError)
                }
            }
        } catch (error) {
            console.error('Erreur lors de l\'initialisation de la carte:', error)
        }
    }, [])

    useEffect(() => {
        createMap()
    }, [])

    return (
        <div className={`w-full h-full ${className}`}>

            {/* @ts-expect-error - capacitor-google-map is a custom element not recognized by TypeScript */}
            <capacitor-google-map
                ref={mapRef}
                style={{
                    display: 'inline-block',
                    width: '100%',
                    height: '100%'
                }}
            />
        </div>
    )
}
