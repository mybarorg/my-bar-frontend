import { Button } from "@/components/ui/button"
import { MapPin, Clock, Tag, Filter } from "lucide-react"
import { motion } from "framer-motion"

interface QuickFiltersProps {
    onFilterClick?: (filter: string) => void
}

export function QuickFilters({ onFilterClick }: QuickFiltersProps) {
    const filters = [
        { id: "nearby", label: "Bars proches", icon: MapPin },
        { id: "recent", label: "Récemment consultés", icon: Clock },
        { id: "tags", label: "Mes préférences", icon: Tag },
        { id: "popular", label: "Populaires", icon: Filter },
    ]

    return (
        <div className="flex gap-3 overflow-x-auto pb-4 px-4 scrollbar-hide -mx-4 md:mx-0">
            {filters.map((filter, index) => {
                const Icon = filter.icon
                return (
                    <motion.div
                        key={filter.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                    >
                        <Button
                            variant="outline"
                            className="rounded-full h-auto py-2 px-4 whitespace-nowrap bg-background/50 backdrop-blur-sm border-primary/20 hover:bg-primary/10 hover:border-primary/50 transition-all duration-300"
                            onClick={() => onFilterClick?.(filter.id)}
                        >
                            <Icon className="w-4 h-4 mr-2 text-primary" />
                            <span className="text-sm font-medium">{filter.label}</span>
                        </Button>
                    </motion.div>
                )
            })}
        </div>
    )
}
