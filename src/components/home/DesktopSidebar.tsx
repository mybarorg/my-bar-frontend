import { useEffect, useState } from "react"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import { apiService } from "@/services/api"
import type { MenuCategoryResDto } from "@/api/models/MenuCategoryResDto"
import { Star, MapPin } from "lucide-react"

export type SidebarFilter =
  | { type: "category"; id: string }
  | { type: "filter"; id: string }

type DesktopSidebarProps = Readonly<{
  activeFilter: SidebarFilter | null
  onFilterChange: (filter: SidebarFilter | null) => void
}>

const quickFilters = [
  { id: "favorites", label: "Favoris", icon: Star },
  { id: "near", label: "À proximité", icon: MapPin },
] as const

export function DesktopSidebar({
  activeFilter,
  onFilterChange,
}: DesktopSidebarProps) {
  const [moods, setMoods] = useState<MenuCategoryResDto[]>([])
  const [drinks, setDrinks] = useState<MenuCategoryResDto[]>([])

  useEffect(() => {
    Promise.all([
      apiService.menuCategories.menuCategoryControllerFindAllV1({
        isMood: true,
        hasIcon: true,
        limit: 20,
        page: 1,
      }),
      apiService.menuCategories.menuCategoryControllerFindAllV1({
        isDrinkable: true,
        hasIcon: true,
        limit: 20,
        page: 1,
      }),
    ])
      .then(([moodRes, drinkRes]) => {
        setMoods(moodRes.data as MenuCategoryResDto[])
        setDrinks(drinkRes.data as MenuCategoryResDto[])
      })
      .catch(console.error)
  }, [])

  const isActive = (type: "category" | "filter", id: string) =>
    activeFilter?.type === type && activeFilter.id === id

  const handleClick = (type: "category" | "filter", id: string) => {
    if (isActive(type, id)) {
      onFilterChange(null)
    } else {
      onFilterChange({ type, id })
    }
  }

  return (
    <aside className="hidden lg:flex flex-col w-60 shrink-0 border-r bg-card/30 relative z-20">
      <div className="h-[calc(100vh-3.5rem)] overflow-y-auto">
        <div className="p-4 space-y-1">
          {moods.length > 0 && (
            <>
              <p className="px-2 pt-2 pb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Ambiances
              </p>
              {moods.map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-sm transition-colors text-left",
                    isActive("category", cat.id)
                      ? "bg-accent text-accent-foreground font-medium"
                      : "text-foreground/70 hover:bg-accent/50 hover:text-foreground"
                  )}
                  onClick={() => handleClick("category", cat.id)}
                >
                  {cat.icon && (
                    <span className="text-base shrink-0">{cat.icon}</span>
                  )}
                  {cat.name}
                </button>
              ))}
            </>
          )}

          {drinks.length > 0 && (
            <>
              <p className="px-2 pt-4 pb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Boissons
              </p>
              {drinks.map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-sm transition-colors text-left",
                    isActive("category", cat.id)
                      ? "bg-accent text-accent-foreground font-medium"
                      : "text-foreground/70 hover:bg-accent/50 hover:text-foreground"
                  )}
                  onClick={() => handleClick("category", cat.id)}
                >
                  {cat.icon && (
                    <span className="text-base shrink-0">{cat.icon}</span>
                  )}
                  {cat.name}
                </button>
              ))}
            </>
          )}

          <Separator className="my-3" />

          <p className="px-2 pb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Filtres
          </p>
          {quickFilters.map(filter => (
            <button
              key={filter.id}
              type="button"
              className={cn(
                "flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-sm transition-colors text-left",
                isActive("filter", filter.id)
                  ? "bg-accent text-accent-foreground font-medium"
                  : "text-foreground/70 hover:bg-accent/50 hover:text-foreground"
              )}
              onClick={() => handleClick("filter", filter.id)}
            >
              <filter.icon className="h-4 w-4 shrink-0" />
              {filter.label}
            </button>
          ))}
        </div>
      </div>
    </aside>
  )
}
