import { Bar } from "@/types/bar"
import { Star, MapPin } from "lucide-react"
import { useNavigate } from "react-router-dom"

interface CompactBarCardProps {
    bar: Bar
    onClick?: () => void
}

export function CompactBarCard({ bar, onClick }: CompactBarCardProps) {
    const navigate = useNavigate()

    const handleClick = () => {
        if (onClick) {
            onClick()
        } else {
            navigate(`/bar/${bar.id}`)
        }
    }

    return (
        <div
            className="flex items-center gap-3 p-3 bg-card hover:bg-accent/50 rounded-xl cursor-pointer transition-colors border border-border/40 shadow-sm"
            onClick={handleClick}
        >
            {/* Image */}
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg">
                <img
                    src={bar.image}
                    alt={bar.name}
                    className="h-full w-full object-cover"
                />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start">
                    <h4 className="font-semibold text-base truncate pr-2">{bar.name}</h4>
                    <div className="flex items-center gap-1 bg-secondary/80 px-1.5 py-0.5 rounded text-xs font-medium shrink-0">
                        <span>{bar.rating}</span>
                        <Star className="h-3 w-3 fill-primary text-primary" />
                    </div>
                </div>

                <p className="text-sm text-muted-foreground truncate">
                    {bar.specialties.join(", ")}
                </p>

                <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1 truncate">
                        <MapPin className="h-3 w-3 shrink-0" />
                        <span className="truncate">{bar.address}</span>
                    </div>
                    <span className={bar.is_open ? "text-green-600 font-medium shrink-0" : "text-red-500 font-medium shrink-0"}>
                        {bar.is_open ? "Ouvert" : "Fermé"}
                    </span>
                </div>
            </div>
        </div>
    )
}
