import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { EventType } from "@/types/event"
import { useState } from "react"

interface EventFiltersProps {
    isOpen: boolean
    onClose: () => void
    initialFilters: {
        type: EventType | "All"
        city: string | "All"
    }
    onApply: (filters: { type: EventType | "All", city: string | "All" }) => void
}

export function EventFilters({ isOpen, onClose, initialFilters, onApply }: EventFiltersProps) {
    const [selectedType, setSelectedType] = useState<EventType | "All">(initialFilters.type)
    const [selectedCity, setSelectedCity] = useState<string | "All">(initialFilters.city)

    // Reset local state when opening with different props if needed, 
    // but usually better to do this with a key or useEffect on parent, 
    // or useEffect here watching isOpen
    // For simplicity, we trust the component remounts or we add an effect:
    /* 
    useEffect(() => {
        if (isOpen) {
            setSelectedType(initialFilters.type)
            setSelectedCity(initialFilters.city)
        }
    }, [isOpen, initialFilters])
    */
    // Since we'll likely conditionally render this component, the state will reset on mount.
    // If we keep it mounted, we might need the effect. Let's assume conditional mount for now.

    const handleApply = () => {
        onApply({ type: selectedType, city: selectedCity })
    }

    const handleReset = () => {
        setSelectedType("All")
        setSelectedCity("All")
    }

    if (!isOpen) return null

    return (
        <div
            className="fixed inset-0 z-[100] bg-background flex flex-col safe-area-pt"
        >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b">
                <h2 className="text-xl font-bold">Filtres</h2>
                <Button variant="ghost" size="icon" onClick={onClose}>
                    <X className="h-6 w-6" />
                </Button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-8">
                <div className="space-y-3">
                    <Label className="text-lg">Type d'événement</Label>
                    <div className="flex flex-wrap gap-2">
                        {["All", "Concert", "Soirée", "Sport", "Culture", "Autre"].map((type) => (
                            <Badge
                                key={type}
                                variant={selectedType === type ? "default" : "outline"}
                                className={`cursor-pointer text-sm py-2 px-4 ${selectedType === type ? "" : "hover:bg-accent"}`}
                                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                onClick={() => setSelectedType(type as any)}
                            >
                                {type === "All" ? "Tout" : type}
                            </Badge>
                        ))}
                    </div>
                </div>

                <div className="space-y-3">
                    <Label className="text-lg">Ville</Label>
                    <div className="flex flex-wrap gap-2">
                        {["All", "Amiens", "Paris", "Lille"].map((city) => (
                            <Badge
                                key={city}
                                variant={selectedCity === city ? "default" : "outline"}
                                className={`cursor-pointer text-sm py-2 px-4 ${selectedCity === city ? "" : "hover:bg-accent"}`}
                                onClick={() => setSelectedCity(city)}
                            >
                                {city === "All" ? "Toutes" : city}
                            </Badge>
                        ))}
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t bg-background space-y-3 safe-area-pb">
                <Button className="w-full h-12 text-lg" onClick={handleApply}>
                    Voir les résultats
                </Button>
                <Button variant="outline" className="w-full h-12 text-lg" onClick={handleReset}>
                    Réinitialiser
                </Button>
            </div>
        </div>
    )
}
