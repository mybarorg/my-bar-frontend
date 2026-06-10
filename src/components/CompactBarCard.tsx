import { BarResDto } from "@/api/models/BarResDto"
import { Star, MapPin, Beer } from "lucide-react"
import { useNavigate } from "react-router-dom"
import type { KeyboardEvent } from "react"

type CompactBarCardProps = Readonly<{
  bar: BarResDto
  onClick?: () => void
}>

export function CompactBarCard({ bar, onClick }: CompactBarCardProps) {
  const navigate = useNavigate()

  const handleClick = () => {
    if (onClick) {
      onClick()
    } else {
      navigate(`/bar/${bar.id}`)
    }
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      handleClick()
    }
  }

  return (
    <div
      role="button"
      tabIndex={0}
      className="w-full text-left flex items-center gap-3 p-3 bg-card hover:bg-accent/50 rounded-xl cursor-pointer transition-colors border border-border/40 shadow-sm"
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      {/* Image */}
      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-muted flex items-center justify-center">
        {bar.favoritePicture ? (
          <img
            src={bar.favoritePicture}
            alt={bar.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <Beer className="h-6 w-6 text-muted-foreground/30" />
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-start">
          <h4 className="font-semibold text-base truncate pr-2">{bar.name}</h4>
          <button
            type="button"
            className="flex items-center gap-1 bg-secondary/80 hover:bg-secondary px-1.5 py-0.5 rounded text-xs font-medium shrink-0 cursor-pointer transition-colors"
            onClick={e => {
              e.stopPropagation()
              navigate(`/bar/${bar.id}/reviews`)
            }}
          >
            <span>{bar.rating ?? "N/A"}</span>
            <Star className="h-3 w-3 fill-primary text-primary" />
          </button>
        </div>

        {bar.favorites && bar.favorites.length > 0 && (
          <p className="text-sm text-muted-foreground truncate">
            {bar.favorites.join(", ")}
          </p>
        )}

        <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
          <div className="flex items-center gap-1 truncate">
            <MapPin className="h-3 w-3 shrink-0" />
            <span className="truncate">{bar.address}</span>
          </div>
          <span
            className={
              bar.is_open
                ? "text-green-600 font-medium shrink-0"
                : "text-red-500 font-medium shrink-0"
            }
          >
            {bar.is_open ? "Ouvert" : "Fermé"}
          </span>
          {bar.is_happy_hour && (
            <span className="text-amber-600 font-medium shrink-0 ml-1">
              • Happy Hour
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
