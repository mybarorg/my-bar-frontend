import { useState, useEffect } from "react"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"

export interface CityData {
  name: string
  lat: number
  lng: number
  postcode?: string
  department?: string
}

interface GeoFeature {
  type: string
  properties: {
    nom: string
    code: string
    codeDepartement: string
    codesPostaux: string[]
  }
  geometry: { type: string; coordinates: [number, number] }
}

type CitySelectorProps = Readonly<{
  onCitySelected: (city: CityData) => void
}>

export function CitySelector({ onCitySelected }: CitySelectorProps) {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<GeoFeature[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([])
      return
    }

    const fetchTimer = setTimeout(async () => {
      setLoading(true)
      try {
        const res = await fetch(
          `https://geo.api.gouv.fr/communes?nom=${encodeURIComponent(
            query
          )}&boost=population&limit=5&format=geojson`
        )
        const data = await res.json()
        if (data.features) {
          setResults(data.features)
        }
      } catch (e) {
        console.error("Erreur lors de la recherche de commune", e)
      } finally {
        setLoading(false)
      }
    }, 400)

    return () => clearTimeout(fetchTimer)
  }, [query])

  return (
    <div className="w-full space-y-2">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          className="pl-9 bg-background"
          placeholder="Entrez une ville (ex: Nantes)"
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
        {loading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
          </div>
        )}
      </div>

      {results.length > 0 && (
        <div className="border rounded-md shadow-sm bg-background divide-y overflow-hidden">
          {results.map(feature => (
            <button
              key={feature.properties.code}
              className="w-full text-left px-4 py-3 hover:bg-muted/50 text-sm flex items-center justify-between transition-colors"
              onClick={() => {
                onCitySelected({
                  name: feature.properties.nom,
                  lng: feature.geometry.coordinates[0],
                  lat: feature.geometry.coordinates[1],
                  postcode: feature.properties.codesPostaux?.[0],
                  department: feature.properties.codeDepartement,
                })
                setQuery("")
                setResults([])
              }}
            >
              <span className="font-medium">{feature.properties.nom}</span>
              <span className="text-muted-foreground text-xs">
                {feature.properties.codeDepartement}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
