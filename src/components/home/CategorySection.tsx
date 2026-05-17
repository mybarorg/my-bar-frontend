import { Card, CardContent } from "@/components/ui/card"
import { useNavigate } from "react-router-dom"
import { cn } from "@/lib/utils"

const categories = [
  {
    id: "beers",
    label: "Bières",
    image:
      "https://images.unsplash.com/photo-1567696911980-2eed69a46042?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    id: "dancing",
    label: "Bars dansant",
    image:
      "https://images.unsplash.com/photo-1566737236500-c8ac43014a67?q=80&w=1740&auto=format&fit=crop",
  },
  {
    id: "sports",
    label: "Sports",
    image:
      "https://images.unsplash.com/photo-1709131121957-87cb1a693e82?q=80&w=1171&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
]

type CategorySectionProps = {
  /** Mobile : grille 3 cols verticales. Desktop : bandeau large façon « vitrine ». */
  layout?: "mobile" | "desktop"
}

export function CategorySection({ layout = "mobile" }: CategorySectionProps) {
  const navigate = useNavigate()
  const isDesktop = layout === "desktop"

  return (
    <div
      className={cn(
        isDesktop
          ? "grid gap-5 md:grid-cols-3 lg:gap-6"
          : "grid grid-cols-3 gap-3"
      )}
    >
      {categories.map(category => (
        <Card
          key={category.id}
          className={cn(
            "overflow-hidden border-0 shadow-none bg-transparent cursor-pointer group relative rounded-2xl ring-1 ring-black/10 transition-all hover:ring-primary/25 dark:ring-white/10",
            isDesktop
              ? "aspect-[21/9] md:aspect-[16/9] lg:rounded-3xl"
              : "aspect-[4/5] shadow-none"
          )}
          onClick={() =>
            navigate("/search", { state: { query: category.label } })
          }
        >
          <div className="absolute inset-0">
            <img
              src={category.image}
              alt=""
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
          </div>
          <CardContent
            className={cn(
              "absolute inset-0 flex items-end justify-center p-4",
              isDesktop && "p-6 md:justify-start md:items-end"
            )}
          >
            <span
              className={cn(
                "font-bold text-white text-center leading-tight drop-shadow-md",
                isDesktop ? "text-lg md:text-xl lg:text-2xl" : "text-sm"
              )}
            >
              {category.label}
            </span>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
