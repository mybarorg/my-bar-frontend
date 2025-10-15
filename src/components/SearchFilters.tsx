import { Search, MapPin, Clock, Star } from "lucide-react"
import { cn } from "@/lib/utils"

interface SearchFiltersProps {
    selectedFilter: string
    onFilterChange: (filter: string) => void
}

const filters = [
    { id: "all", label: "Tout", icon: Search },
    { id: "bars", label: "Bars", icon: MapPin },
    { id: "events", label: "Événements", icon: Clock },
    { id: "favorites", label: "Favoris", icon: Star },
]

export function SearchFilters({ selectedFilter, onFilterChange }: SearchFiltersProps) {
    return (
        <div className="px-4 py-4">
            <div className="flex gap-2 overflow-x-auto pb-2">
                {filters.map((filter) => {
                    const Icon = filter.icon
                    const isActive = selectedFilter === filter.id

                    return (
                        <button
                            key={filter.id}
                            onClick={() => onFilterChange(filter.id)}
                            className={cn(
                                "floating-filter-button",
                                "flex items-center gap-2 px-4 py-2 rounded-xl",
                                "whitespace-nowrap transition-all duration-200",
                                isActive
                                    ? "text-primary bg-primary/10 shadow-sm"
                                    : "text-muted-foreground hover:text-foreground hover:bg-muted/30"
                            )}
                        >
                            <Icon className="h-4 w-4" />
                            <span className="text-sm font-medium">{filter.label}</span>
                        </button>
                    )
                })}
            </div>
        </div>
    )
}
