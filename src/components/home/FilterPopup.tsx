import { useEffect, useMemo, useState, type ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { apiService } from "@/services/api"
import type { MenuCategoryResDto } from "@/api/models/MenuCategoryResDto"

type FilterPopupProps = Readonly<{
  trigger: ReactNode
  selectedCategoryIds: string[]
  onApply: (ids: string[]) => void
}>

/** Roughly two rows of tags shown when collapsed. */
const INITIAL_VISIBLE = 8

type FilterSectionProps = Readonly<{
  title: string
  categories: MenuCategoryResDto[]
  draft: Set<string>
  onToggle: (id: string) => void
}>

function FilterSection({
  title,
  categories,
  draft,
  onToggle,
}: FilterSectionProps) {
  const [visible, setVisible] = useState(INITIAL_VISIBLE)

  if (categories.length === 0) return null

  const shown = categories.slice(0, visible)
  const hasMore = visible < categories.length

  return (
    <div className="space-y-3">
      <h3 className="text-base font-semibold">{title}</h3>
      <div className="flex flex-wrap gap-2">
        {shown.map(cat => {
          const active = draft.has(cat.id)
          return (
            <button
              key={cat.id}
              type="button"
              aria-pressed={active}
              onClick={() => onToggle(cat.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-colors",
                active
                  ? "border-foreground bg-foreground/5 font-medium text-foreground"
                  : "border-border text-foreground/80 hover:border-foreground/40"
              )}
            >
              {cat.icon && <span className="text-base">{cat.icon}</span>}
              {cat.name}
            </button>
          )
        })}
      </div>
      {hasMore && (
        <button
          type="button"
          className="text-sm font-semibold text-primary underline-offset-2 hover:underline"
          onClick={() => setVisible(categories.length)}
        >
          Voir plus
        </button>
      )}
    </div>
  )
}

export function FilterPopup({
  trigger,
  selectedCategoryIds,
  onApply,
}: FilterPopupProps) {
  const [open, setOpen] = useState(false)
  const [moods, setMoods] = useState<MenuCategoryResDto[]>([])
  const [drinks, setDrinks] = useState<MenuCategoryResDto[]>([])
  const [draft, setDraft] = useState<Set<string>>(
    () => new Set(selectedCategoryIds)
  )

  useEffect(() => {
    Promise.all([
      apiService.menuCategories.menuCategoryControllerFindAllV1({
        isMood: true,
        hasIcon: true,
        limit: 50,
        page: 1,
      }),
      apiService.menuCategories.menuCategoryControllerFindAllV1({
        isDrinkable: true,
        hasIcon: true,
        limit: 50,
        page: 1,
      }),
    ])
      .then(([moodRes, drinkRes]) => {
        setMoods(moodRes.data as MenuCategoryResDto[])
        setDrinks(drinkRes.data as MenuCategoryResDto[])
      })
      .catch(console.error)
  }, [])

  // Re-sync the draft with the applied selection whenever the popup opens.
  useEffect(() => {
    if (open) setDraft(new Set(selectedCategoryIds))
  }, [open, selectedCategoryIds])

  const selectedCount = useMemo(() => draft.size, [draft])

  const toggle = (id: string) => {
    setDraft(prev => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        className="flex max-h-[70vh] w-[min(36rem,calc(100vw-2rem))] flex-col rounded-2xl p-0 shadow-xl"
      >
        {/* Header */}
        <div className="px-6 py-4">
          <h2 className="text-lg font-semibold">Filtres</h2>
        </div>
        <Separator />

        {/* Body */}
        <div className="flex-1 space-y-8 overflow-y-auto px-6 py-6">
          <FilterSection
            title="Ambiances"
            categories={moods}
            draft={draft}
            onToggle={toggle}
          />
          <FilterSection
            title="Boissons"
            categories={drinks}
            draft={draft}
            onToggle={toggle}
          />
        </div>

        {/* Footer */}
        <Separator />
        <div className="flex items-center justify-between px-6 py-4">
          <Button
            variant="ghost"
            className="h-10 px-5 font-semibold underline-offset-2 hover:underline"
            onClick={() => setDraft(new Set())}
          >
            Réinitialiser
          </Button>
          <Button
            className="h-10 px-5"
            onClick={() => {
              onApply([...draft])
              setOpen(false)
            }}
          >
            Appliquer
            {selectedCount > 0 && ` (${selectedCount})`}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
