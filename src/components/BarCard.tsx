import { BarResDto } from "@/api"
import { Star, Clock, Beer, Coffee } from "lucide-react"
import { useNavigate } from "react-router-dom"
import type { KeyboardEvent } from "react"

type BarCardProps = Readonly<{
  bar: BarResDto
  onClick?: () => void
}>

export function BarCard({ bar, onClick }: BarCardProps) {
  const navigate = useNavigate()

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      onClick?.()
    }
  }

  return (
    <div
      role="button"
      tabIndex={0}
      className="group cursor-pointer space-y-2 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-xl p-1 -m-1 text-left w-full bg-transparent"
      onClick={onClick}
      onKeyDown={handleKeyDown}
    >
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
          <h3 className="font-bold text-lg leading-tight text-foreground">
            {bar.name}
          </h3>
          <button
            type="button"
            className="flex items-center gap-1 bg-secondary/50 hover:bg-secondary px-1.5 py-0.5 rounded-md cursor-pointer transition-colors"
            onClick={e => {
              e.stopPropagation()
              navigate(`/bar/${bar.id}/reviews`)
            }}
          >
            <span className="text-xs font-semibold">{bar.rating ?? "N/A"}</span>
            <Star className="h-3 w-3 fill-primary text-primary" />
          </button>
        </div>

        {/* Subtitle: Type/Specialties */}
        {bar.favorites && bar.favorites.length > 0 && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="truncate">{bar.favorites.join(", ")}</span>
          </div>
        )}

        {/* Footer: Status/Time */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="h-3.5 w-3.5" />
          <span>{bar.is_open ? "Ouvert" : "Fermé"}</span>
          {bar.is_happy_hour && (
            <span className="text-amber-600 font-medium ml-1 flex items-center gap-1">
              • <Coffee className="h-3 w-3" /> Happy Hour
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
