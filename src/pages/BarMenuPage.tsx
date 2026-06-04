import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { apiService } from "@/services/api"
import { BarMenuItemResDto } from "@/api/models/BarMenuItemResDto"
import { Loader2, ArrowLeft } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useIsMobile } from "@/hooks/use-mobile"

export default function BarMenuPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const isMobile = useIsMobile()
  const [menuItems, setMenuItems] = useState<BarMenuItemResDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState<string>("")

  useEffect(() => {
    const fetchMenu = async () => {
      setIsLoading(true)
      try {
        const response =
          await apiService.barMenuItems.barMenuItemControllerFindByBarV1({
            barId: id!,
            limit: 500, // Fetching all items
          })
        // @ts-expect-error Since response.data typing might be strictly `any` based on DTO mapping
        const items: BarMenuItemResDto[] = response.data || []
        setMenuItems(items)

        // Set first category as active initially
        if (items.length > 0) {
          const firstCat = items[0].menuItem?.category?.name || "Autres"
          setActiveCategory(firstCat)
        }
      } catch (error) {
        console.error("Failed to load menu", error)
      } finally {
        setIsLoading(false)
      }
    }

    if (id) {
      fetchMenu()
    }
  }, [id])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    )
  }

  if (menuItems.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-4">
        <p className="text-muted-foreground">
          La carte de ce bar n'est pas encore disponible.
        </p>
        <Button onClick={() => navigate(-1)}>Retour</Button>
      </div>
    )
  }

  // Group items
  const groupedItems = menuItems.reduce(
    (acc, item) => {
      const categoryName = item.menuItem?.category?.name || "Autres"
      if (!acc[categoryName]) {
        acc[categoryName] = []
      }
      acc[categoryName].push(item)
      return acc
    },
    {} as Record<string, BarMenuItemResDto[]>
  )

  const categories = Object.keys(groupedItems)

  const getCategoryId = (cat: string) =>
    `category-${cat.replace(/\s+/g, "-").toLowerCase()}`

  const scrollToCategory = (cat: string) => {
    setActiveCategory(cat)
    const element = document.getElementById(getCategoryId(cat))
    if (element) {
      // scrollIntoView automatically finds the correct scrolling container (useful for Capacitor apps)
      // and inherently respects the 'scroll-mt-36' class we added to the target div!
      element.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }

  if (isMobile) {
    return (
      // MOBILE LAYOUT — unchanged
      <div className="min-h-screen bg-background pb-24 safe-area-pb">
        {/* Sticky Header */}
        <div className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 border-b">
          <div className="flex items-center p-4 safe-area-pt gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate(-1)}
              className="shrink-0"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-bold">La Carte</h1>
          </div>

          {/* Categories Horizontal Scroll */}
          <div className="flex gap-2 overflow-x-auto px-4 pb-3 scrollbar-hide py-1">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => scrollToCategory(cat)}
                className={cn(
                  "px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
                  activeCategory === cat
                    ? "bg-primary text-primary-foreground shadow"
                    : "bg-secondary/50 text-secondary-foreground hover:bg-secondary/80"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Menu List */}
        <div className="px-4 mt-6 space-y-8">
          {categories.map(category => (
            <div
              key={category}
              id={getCategoryId(category)}
              className="space-y-4 scroll-mt-36"
            >
              <h2 className="text-2xl font-bold sticky top-[140px] bg-background/90 py-2 z-40">
                {category}
              </h2>
              <div className="grid grid-cols-1 gap-4">
                {groupedItems[category].map(item => (
                  <Card
                    key={item.id}
                    className="overflow-hidden border-none bg-card shadow-sm"
                  >
                    <div className="flex h-full">
                      {(item.image || item.menuItem?.photo) && (
                        <div className="w-28 shrink-0">
                          <img
                            src={item.image || item.menuItem?.photo || ""}
                            alt={item.menuItem?.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <CardContent className="p-4 flex-1 flex flex-col justify-center">
                        <div className="flex justify-between items-start gap-2 mb-1">
                          <h3 className="font-semibold text-base leading-tight">
                            {item.menuItem?.name}
                          </h3>
                        </div>
                        {item.description && (
                          <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                            {item.description}
                          </p>
                        )}
                        <div className="mt-auto pt-2 flex flex-wrap gap-2">
                          {item.prices?.map(price => (
                            <span
                              key={price.id}
                              className="inline-flex items-center rounded bg-secondary px-2 py-0.5 text-sm font-medium"
                            >
                              {price.price}€
                              {price.quantity > 0 && price.unit
                                ? ` / ${price.quantity}${price.unit.toLowerCase()}`
                                : ""}
                            </span>
                          ))}
                        </div>
                      </CardContent>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  // DESKTOP LAYOUT
  return (
    <div className="flex-1 min-h-0 overflow-y-auto">
      <div className="max-w-7xl mx-auto px-4 md:px-8 pt-6 pb-12 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">La Carte</h1>
        </div>

        {/* Categories pills */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => scrollToCategory(cat)}
              className={cn(
                "px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
                activeCategory === cat
                  ? "bg-primary text-primary-foreground shadow"
                  : "bg-secondary/50 text-secondary-foreground hover:bg-secondary/80"
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Menu grid */}
        <div className="space-y-8">
          {categories.map(category => (
            <div
              key={category}
              id={getCategoryId(category)}
              className="space-y-4 scroll-mt-24"
            >
              <h2 className="text-xl font-bold">{category}</h2>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
                {groupedItems[category].map(item => (
                  <Card
                    key={item.id}
                    className="overflow-hidden border-none bg-card shadow-sm"
                  >
                    <div className="flex h-full">
                      {(item.image || item.menuItem?.photo) && (
                        <div className="w-28 shrink-0">
                          <img
                            src={item.image || item.menuItem?.photo || ""}
                            alt={item.menuItem?.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <CardContent className="p-4 flex-1 flex flex-col justify-center">
                        <div className="flex justify-between items-start gap-2 mb-1">
                          <h3 className="font-semibold text-base leading-tight">
                            {item.menuItem?.name}
                          </h3>
                        </div>
                        {item.description && (
                          <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                            {item.description}
                          </p>
                        )}
                        <div className="mt-auto pt-2 flex flex-wrap gap-2">
                          {item.prices?.map(price => (
                            <span
                              key={price.id}
                              className="inline-flex items-center rounded bg-secondary px-2 py-0.5 text-sm font-medium"
                            >
                              {price.price}€
                              {price.quantity > 0 && price.unit
                                ? ` / ${price.quantity}${price.unit.toLowerCase()}`
                                : ""}
                            </span>
                          ))}
                        </div>
                      </CardContent>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
