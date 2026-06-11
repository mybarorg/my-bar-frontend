import { useEffect, useState, useRef } from "react"
import { useNavigate } from "react-router-dom"
import { useGeolocation } from "@/hooks/useGeolocation"
import { useIsMobile } from "@/hooks/use-mobile"
import { MapBarCard } from "@/components/map/MapBarCard"
import { Clock, Beer, Euro, Star, Loader2, Expand } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  APIProvider,
  Map,
  AdvancedMarker,
  MapCameraChangedEvent,
} from "@vis.gl/react-google-maps"
import { apiService } from "@/services/api"
import { runtimeConfig } from "@/config/runtime"
import { BarResDto } from "@/api/models/BarResDto"

type MapProps = Readonly<{
  className?: string
  initialBarId?: string
  compact?: boolean
}>

type ViewMode = "rating" | "price"

export function MapComponent({
  className,
  initialBarId,
  compact = false,
}: MapProps) {
  const navigate = useNavigate()
  const isMobile = useIsMobile()
  const { position, getCurrentPosition } = useGeolocation()
  const [selectedBar, setSelectedBar] = useState<BarResDto | null>(null)
  const [filters, setFilters] = useState({
    onlyOpen: false,
    onlyHappyHour: false,
  })
  const [viewMode, setViewMode] = useState<ViewMode>("rating")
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
    // If we have an initialBarId, we skip geolocation auto-center locally
    // and wait for the bar fetch to center on the bar.
    if (initialBarId) return

    const initLocation = async () => {
      const pos = await getCurrentPosition()
      if (pos) {
        setCenter({ lat: pos.latitude, lng: pos.longitude })
      }
    }
    initLocation()
  }, [getCurrentPosition, initialBarId])

  // Handle initialBarId
  useEffect(() => {
    if (!initialBarId) return

    const fetchInitialBar = async () => {
      try {
        setIsLoading(true)
        const bar = await apiService.bars.barControllerFindBarV1({
          id: initialBarId,
        })
        if (bar?.latitude != null && bar?.longitude != null) {
          setCenter({ lat: bar.latitude, lng: bar.longitude })
          setSelectedBar(bar)
          // Add to displayed bars so marker exists
          setDisplayedBars(prev => {
            if (prev.some(b => b.id === bar.id)) return prev
            return [...prev, bar]
          })
        }
      } catch (err) {
        console.error("Failed to load initial bar", err)
      } finally {
        setIsLoading(false)
      }
    }

    fetchInitialBar()
  }, [initialBarId])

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

  const apiKey = runtimeConfig.googleMapsApiKey || "YOUR_API_KEY"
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

      const fetchedBars = await apiService.bars.barControllerFindBarsInBoundsV1(
        {
          northLat: north,
          westLng: west,
          southLat: south,
          eastLng: east,
        }
      )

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
        console.log("testttt")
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
          gestureHandling={"greedy"}
          disableDefaultUI={true}
          className="w-full h-full"
          onCameraChanged={handleCameraChanged}
          onBoundsChanged={handleCameraChanged}
          onClick={() => setSelectedBar(null)}
        >
          {/* User Location Marker */}
          {position && (
            <AdvancedMarker
              position={{ lat: position.latitude, lng: position.longitude }}
            >
              <svg
                width="25"
                height="41"
                viewBox="0 0 25 41"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M12.5 0C5.6 0 0 5.6 0 12.5c0 12.5 12.5 28.5 12.5 28.5s12.5-16 12.5-28.5C25 5.6 19.4 0 12.5 0z"
                  fill="#3b82f6"
                />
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
                <BarMarker
                  bar={bar}
                  viewMode={viewMode}
                  isActive={selectedBar?.id === bar.id}
                />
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
        {!compact && (
          <div
            className={`absolute left-4 right-4 flex flex-row justify-between items-start gap-2 z-10 pointer-events-none ${isMobile ? "top-14" : "top-[calc(1rem+env(safe-area-inset-top))]"}`}
          >
            {/* Filters Row */}
            <div className="flex gap-2 overflow-x-auto pb-1 pointer-events-auto no-scrollbar">
              <Button
                size="sm"
                variant={filters.onlyOpen ? "default" : "secondary"}
                className="rounded-full shadow-md text-xs h-8"
                onClick={() =>
                  setFilters(prev => ({ ...prev, onlyOpen: !prev.onlyOpen }))
                }
              >
                <Clock className="w-3 h-3 mr-1.5" />
                Ouvert
              </Button>
              <Button
                size="sm"
                variant={filters.onlyHappyHour ? "default" : "secondary"}
                className="rounded-full shadow-md text-xs h-8"
                onClick={() =>
                  setFilters(prev => ({
                    ...prev,
                    onlyHappyHour: !prev.onlyHappyHour,
                  }))
                }
              >
                <Beer className="w-3 h-3 mr-1.5" />
                Happy Hour
              </Button>
            </div>

            {/* View Mode */}
            <div className="flex shrink-0 pointer-events-auto">
              <div className="bg-background/90 backdrop-blur rounded-lg shadow-md p-1 flex gap-1">
                <Button
                  size="icon"
                  variant={viewMode === "rating" ? "default" : "ghost"}
                  className="h-8 w-8 rounded-md"
                  onClick={() => setViewMode("rating")}
                  title="Statut"
                >
                  <Star className="w-4 h-4" />
                </Button>
                <Button
                  size="icon"
                  variant={viewMode === "price" ? "default" : "ghost"}
                  className="h-8 w-8 rounded-md"
                  onClick={() => setViewMode("price")}
                  title="Prix"
                >
                  <Euro className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Compact: Agrandir button */}
        {compact && (
          <Button
            size="sm"
            variant="secondary"
            className="absolute top-3 right-3 z-10 rounded-full shadow-md text-xs h-8"
            onClick={() => navigate("/map")}
          >
            <Expand className="w-3.5 h-3.5 mr-1.5" />
            Agrandir
          </Button>
        )}

        {/* Bottom Card Overlay */}
        {selectedBar && (
          <MapBarCard bar={selectedBar} onClose={() => setSelectedBar(null)} />
        )}
      </div>
    </APIProvider>
  )
}

function BarMarker({
  bar,
  viewMode,
  isActive,
}: {
  bar: BarResDto
  viewMode: ViewMode
  isActive: boolean
}) {
  const rating = bar.rating ?? 0
  const priceLevel = bar.price_level
  const isOpen = bar.is_open ?? true

  const color =
    viewMode === "rating"
      ? rating >= 4.5
        ? "#10b981"
        : rating >= 4.0
          ? "#f59e0b"
          : "#ef4444"
      : priceLevel === 1
        ? "#10b981"
        : priceLevel === 2
          ? "#f59e0b"
          : priceLevel === 3
            ? "#ef4444"
            : "#9ca3af"

  const text =
    viewMode === "rating"
      ? rating.toFixed(1).replace(".", ",")
      : `${priceLevel ?? 0}€`

  const Icon = viewMode === "rating" ? Star : Euro

  return (
    <div
      style={{
        transform: `scale(${isActive ? 1.2 : 1})`,
        transition: "transform 0.2s",
        filter: "drop-shadow(0px 2px 2px rgba(0,0,0,0.3))",
      }}
      className="relative"
    >
      <div className="flex items-center gap-1.5 bg-white rounded-full px-2 py-1">
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
          style={{ backgroundColor: color }}
        >
          <Icon className="w-4 h-4 text-white" />
        </div>
        <span className="text-sm font-bold text-gray-700 pr-1 whitespace-nowrap">
          {text}
        </span>
      </div>
      <div
        className="absolute left-1/2 -translate-x-1/2"
        style={{
          bottom: -7,
          width: 0,
          height: 0,
          borderLeft: "6px solid transparent",
          borderRight: "6px solid transparent",
          borderTop: "8px solid white",
        }}
      />
      <div
        className={`absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${isOpen ? "bg-green-500" : "bg-red-500"}`}
      />
    </div>
  )
}
