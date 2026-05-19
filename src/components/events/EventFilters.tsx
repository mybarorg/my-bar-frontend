import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import {
  ALL_EVENT_FILTER,
  type EventCityFilter,
  type EventFiltersState,
  type EventTypeFilter,
} from "@/types/event-filters"
import { useState } from "react"

const EVENT_TYPES: EventTypeFilter[] = [
  ALL_EVENT_FILTER,
  "Concert",
  "Soirée",
  "Sport",
  "Culture",
  "Autre",
]

const CITIES: EventCityFilter[] = [ALL_EVENT_FILTER, "Amiens", "Paris", "Lille"]

type EventFiltersProps = Readonly<{
  isOpen: boolean
  onClose: () => void
  initialFilters: EventFiltersState
  onApply: (filters: EventFiltersState) => void
}>

function isEventTypeFilter(value: string): value is EventTypeFilter {
  return (EVENT_TYPES as string[]).includes(value)
}

export function EventFilters({
  isOpen,
  onClose,
  initialFilters,
  onApply,
}: EventFiltersProps) {
  const [selectedType, setSelectedType] = useState<EventTypeFilter>(
    initialFilters.type
  )
  const [selectedCity, setSelectedCity] = useState<EventCityFilter>(
    initialFilters.city
  )

  const handleApply = () => {
    onApply({ type: selectedType, city: selectedCity })
  }

  const handleReset = () => {
    setSelectedType(ALL_EVENT_FILTER)
    setSelectedCity(ALL_EVENT_FILTER)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[100] bg-background flex flex-col safe-area-pt">
      <div className="flex items-center justify-between p-4 border-b">
        <h2 className="text-xl font-bold">Filtres</h2>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-6 w-6" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-8">
        <div className="space-y-3">
          <Label className="text-lg">Type d'événement</Label>
          <div className="flex flex-wrap gap-2">
            {EVENT_TYPES.map(type => (
              <Badge
                key={type}
                variant={selectedType === type ? "default" : "outline"}
                className={`cursor-pointer text-sm py-2 px-4 ${selectedType === type ? "" : "hover:bg-accent"}`}
                onClick={() => {
                  if (isEventTypeFilter(type)) setSelectedType(type)
                }}
              >
                {type === ALL_EVENT_FILTER ? "Tout" : type}
              </Badge>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <Label className="text-lg">Ville</Label>
          <div className="flex flex-wrap gap-2">
            {CITIES.map(city => (
              <Badge
                key={city}
                variant={selectedCity === city ? "default" : "outline"}
                className={`cursor-pointer text-sm py-2 px-4 ${selectedCity === city ? "" : "hover:bg-accent"}`}
                onClick={() => setSelectedCity(city)}
              >
                {city === ALL_EVENT_FILTER ? "Toutes" : city}
              </Badge>
            ))}
          </div>
        </div>
      </div>

      <div className="p-4 border-t bg-background space-y-3 safe-area-pb">
        <Button className="w-full h-12 text-lg" onClick={handleApply}>
          Voir les résultats
        </Button>
        <Button
          variant="outline"
          className="w-full h-12 text-lg"
          onClick={handleReset}
        >
          Réinitialiser
        </Button>
      </div>
    </div>
  )
}
