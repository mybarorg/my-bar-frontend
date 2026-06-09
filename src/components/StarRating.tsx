import { Star } from "lucide-react"
import { cn } from "@/lib/utils"

const STAR_LEVELS = [1, 2, 3, 4, 5] as const

type StarRatingProps = Readonly<{
  rating: number
  starClassName?: string
  className?: string
}>

export function StarRating({
  rating,
  starClassName = "h-3 w-3",
  className,
}: StarRatingProps) {
  const filledThrough = Math.round(rating)

  return (
    <span className={cn("inline-flex gap-0.5", className)}>
      {STAR_LEVELS.map(level => (
        <Star
          key={level}
          className={cn(
            starClassName,
            level <= filledThrough
              ? "fill-yellow-400 text-yellow-400"
              : "fill-transparent stroke-muted-foreground/60"
          )}
        />
      ))}
    </span>
  )
}

type ReviewStarRatingProps = Readonly<{
  rating: number
  starClassName?: string
  className?: string
}>

export function ReviewStarRating({
  rating,
  starClassName = "h-3.5 w-3.5",
  className,
}: ReviewStarRatingProps) {
  return (
    <span className={cn("inline-flex", className)}>
      {STAR_LEVELS.map(level => (
        <Star
          key={level}
          className={cn(
            starClassName,
            level <= rating
              ? "fill-yellow-400 text-yellow-400"
              : "fill-transparent stroke-muted-foreground/60"
          )}
        />
      ))}
    </span>
  )
}
