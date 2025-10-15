import { GoogleMap } from "@capacitor/google-maps"
import { Bar } from "@/types/bar"
import { useEffect, useRef, useCallback } from "react"
import { useGeolocation } from "@/hooks/useGeolocation"
import { CameraIdleCallbackData } from "@capacitor/google-maps/dist/typings/definitions"

interface MapProps {
    bars: Bar[]
    className: string
}

export function MapComponent({ bars }: MapProps) {
    const mapRef = useRef<HTMLDivElement>(null)
    const { position, loading, error, permissionStatus, getCurrentPosition } = useGeolocation()

    const createMap = useCallback(async () => {
        if (!mapRef.current) return

        try {
            // Obtenir la position de l'utilisateur
            let userPosition = position
            if (!userPosition) {
                userPosition = await getCurrentPosition()
            }

            const center = {
                lat: userPosition?.latitude || 0,
                lng: userPosition?.longitude || 0
            }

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
                    center,
                    zoom: userPosition ? 15 : 13
                }
            })

            await newMap.setOnBoundsChangedListener((data: CameraIdleCallbackData) => {
                console.log('Le zoom a changé , Nouveau :', data);
            });


            // Ajouter un marqueur pour la position de l'utilisateur si disponible
            if (userPosition) {
                try {
                    await newMap.addMarker({
                        coordinate: {
                            lat: userPosition.latitude,
                            lng: userPosition.longitude
                        },
                        title: "Votre position",
                        snippet: "Vous êtes ici",
                        iconUrl: "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`
                            <svg width="25" height="41" viewBox="0 0 25 41" xmlns="http://www.w3.org/2000/svg">
                                <path d="M12.5 0C5.6 0 0 5.6 0 12.5c0 12.5 12.5 28.5 12.5 28.5s12.5-16 12.5-28.5C25 5.6 19.4 0 12.5 0z" fill="#3b82f6"/>
                                <circle cx="12.5" cy="12.5" r="8" fill="white"/>
                                <circle cx="12.5" cy="12.5" r="4" fill="#3b82f6"/>
                            </svg>
                        `)
                    })
                } catch (userMarkerError) {
                    console.warn('Erreur lors de l\'ajout du marqueur utilisateur:', userMarkerError)
                }
            }

            // Ajouter les marqueurs des bars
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
    }, [position, getCurrentPosition])

    useEffect(() => {
        createMap()
    }, [createMap])

    // Afficher un message d'erreur si les permissions sont refusées ou en cas d'erreur
    if (permissionStatus === 'denied' || error) {
        return (
            <div className={`w-full h-full flex items-center justify-center bg-gray-100 rounded-lg`}>
                <div className="text-center p-6">
                    <div className="text-red-500 text-6xl mb-4">📍</div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">
                        Géolocalisation indisponible
                    </h3>
                    <p className="text-gray-600 mb-4">
                        {error || 'Les permissions de géolocalisation sont nécessaires pour afficher la carte.'}
                    </p>
                    <button
                        onClick={() => getCurrentPosition()}
                        className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors"
                    >
                        Réessayer
                    </button>
                </div>
            </div>
        )
    }

    // Afficher un indicateur de chargement pendant la récupération de la position
    if (loading) {
        return (
            <div className={`w-full h-full flex items-center justify-center bg-gray-100 rounded-lg`}>
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                    <p className="text-gray-600">Récupération de votre position...</p>
                </div>
            </div>
        )
    }

    return (
        <div className={`w-full h-full`}>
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
