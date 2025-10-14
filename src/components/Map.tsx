import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet"
import { Icon } from "leaflet"
import { Bar } from "@/types/bar"
import { Badge } from "@/components/ui/badge"
import { Star, MapPin, Beer } from "lucide-react"
import "leaflet/dist/leaflet.css"

interface MapProps {
    bars: Bar[]
    className?: string
}

// Icônes personnalisées pour les marqueurs
const createCustomIcon = (isOpen: boolean) => {
    const color = isOpen ? '#10b981' : '#ef4444'

    // SVG sans emoji pour éviter les problèmes d'encodage
    const svgContent = `
    <svg width="25" height="41" viewBox="0 0 25 41" xmlns="http://www.w3.org/2000/svg">
      <path d="M12.5 0C5.6 0 0 5.6 0 12.5c0 12.5 12.5 28.5 12.5 28.5s12.5-16 12.5-28.5C25 5.6 19.4 0 12.5 0z" fill="${color}"/>
      <circle cx="12.5" cy="12.5" r="8" fill="white"/>
      <circle cx="12.5" cy="10" r="3" fill="${color}"/>
      <rect x="10" y="12" width="5" height="3" rx="1" fill="${color}"/>
    </svg>
  `

    const shadowContent = `
    <svg width="25" height="41" viewBox="0 0 25 41" xmlns="http://www.w3.org/2000/svg">
      <path d="M12.5 0C5.6 0 0 5.6 0 12.5c0 12.5 12.5 28.5 12.5 28.5s12.5-16 12.5-28.5C25 5.6 19.4 0 12.5 0z" fill="rgba(0,0,0,0.3)"/>
    </svg>
  `

    return new Icon({
        iconUrl: "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgContent),
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowUrl: "data:image/svg+xml;charset=utf-8," + encodeURIComponent(shadowContent),
        shadowSize: [25, 41],
        shadowAnchor: [12, 41]
    })
}

export function MapComponent({ bars, className = "" }: MapProps) {
    // Centre de la carte (Paris par défaut)
    const center: [number, number] = [48.8566, 2.3522]

    return (
        <div className={`w-full h-full ${className}`}>
            <MapContainer
                center={center}
                zoom={13}
                className="w-full h-full rounded-lg"
                scrollWheelZoom={false}
                zoomControl={false}
                doubleClickZoom={false}
                touchZoom={false}
                boxZoom={false}
                keyboard={false}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {bars.map((bar) => (
                    <Marker
                        key={bar.id}
                        position={[bar.coordinates.lat, bar.coordinates.lng]}
                        icon={createCustomIcon(bar.is_open)}
                    >
                        <Popup className="custom-popup">
                            <div className="p-2 min-w-[200px]">
                                <div className="flex items-center justify-between mb-2">
                                    <h3 className="font-semibold text-sm">{bar.name}</h3>
                                    <Badge variant={bar.is_open ? "success" : "destructive"} className="text-xs">
                                        {bar.is_open ? "Ouvert" : "Fermé"}
                                    </Badge>
                                </div>

                                <div className="flex items-center gap-1 mb-2">
                                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                    <span className="text-xs">{bar.rating}</span>
                                </div>

                                <div className="flex items-start gap-1 mb-2">
                                    <MapPin className="h-3 w-3 text-muted-foreground mt-0.5 shrink-0" />
                                    <span className="text-xs text-muted-foreground">{bar.address}</span>
                                </div>

                                <div className="flex items-start gap-1">
                                    <Beer className="h-3 w-3 text-muted-foreground mt-0.5 shrink-0" />
                                    <span className="text-xs text-muted-foreground">{bar.specialties.join(", ")}</span>
                                </div>
                            </div>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>
        </div>
    )
}
