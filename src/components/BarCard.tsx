
import { BarResDto } from "@/api"
import { Star, Clock, Music, Beer } from "lucide-react"

interface BarCardProps {
    bar: BarResDto
    onClick?: () => void
}

export function BarCard({ bar, onClick }: BarCardProps) {
    return (
        <div className="group cursor-pointer space-y-2" onClick={onClick}>
            {/* Image Container */}
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted">
                {bar.favoritePicture ? (
                    <img
                        src={bar.favoritePicture}
                        alt={bar.name}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                ) : (
                    <div className="flex h-full w-full items-center justify-center bg-muted">
                        <Beer className="h-10 w-10 text-muted-foreground/20" />
                    </div>
                )}
            </div>

            {/* Content */}
            <div className="space-y-1">
                {/* Header: Name & Rating */}
                <div className="flex items-start justify-between">
                    <h3 className="font-bold text-lg leading-tight text-foreground">{bar.name}</h3>
                    <div className="flex items-center gap-1 bg-secondary/50 px-1.5 py-0.5 rounded-md">
                        <span className="text-xs font-semibold">"MOCK"</span>
                        <Star className="h-3 w-3 fill-primary text-primary" />
                    </div>
                </div>

                {/* Subtitle: Type/Specialties */}
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Music className="h-3.5 w-3.5" />
                    <span className="truncate">
                        MOCK SPECILITE
                    </span>
                </div>

                {/* Footer: Status/Time */}
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" />
                    <span>
                        {false ? "Ouvert" : "Fermé"} • Ferme à 23h00
                    </span>
                </div>
            </div>
        </div>
    )
}
