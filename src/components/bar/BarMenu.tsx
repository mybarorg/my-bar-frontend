import { useState, useEffect } from "react"
import { apiService } from "@/services/api"
import { BarMenuItemResDto } from "@/api/models/BarMenuItemResDto"
import { Loader2 } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

type BarMenuProps = Readonly<{
  barId: string
}>

export function BarMenu({ barId }: BarMenuProps) {
  const [menuItems, setMenuItems] = useState<BarMenuItemResDto[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchMenu = async () => {
      setIsLoading(true)
      try {
        const response =
          await apiService.barMenuItems.barMenuItemControllerFindByBarV1({
            barId,
            limit: 100, // Fetching a large batch by default, assuming menus aren't huge
          })
        // @ts-expect-error Since response.data typing might be strictly `any` based on DTO mapping
        setMenuItems(response.data || [])
      } catch (error) {
        console.error("Failed to load menu", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchMenu()
  }, [barId])

  if (isLoading) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    )
  }

  if (menuItems.length === 0) {
    return (
      <div className="text-center p-6 bg-secondary/10 rounded-xl mt-4">
        <p className="text-muted-foreground">
          La carte de ce bar n'est pas encore disponible.
        </p>
      </div>
    )
  }

  // Group items by category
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

  return (
    <div className="space-y-6 mt-6">
      <h3 className="font-bold text-xl mb-4 text-primary">La Carte</h3>
      {Object.entries(groupedItems).map(([category, items]) => (
        <div key={category} className="space-y-4">
          <h4 className="font-semibold text-lg border-b pb-2">{category}</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {items.map(item => (
              <Card
                key={item.id}
                className="overflow-hidden border-none bg-secondary/10 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex h-full">
                  {(item.image || item.menuItem?.photo) && (
                    <div className="w-24 shrink-0">
                      <img
                        src={item.image || item.menuItem?.photo || ""}
                        alt={item.menuItem?.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <CardContent className="p-4 flex-1 flex flex-col justify-center">
                    <div className="flex justify-between items-start gap-2 mb-1">
                      <h5 className="font-medium leading-tight">
                        {item.menuItem?.name}
                      </h5>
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
                          className="inline-flex items-center rounded-md bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary"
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
  )
}
