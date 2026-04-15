import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { motion } from "framer-motion"
import { useState, useEffect } from "react"
import { Loader2, Search } from "lucide-react"
import { apiService } from "@/services/api"
import type { MenuCategoryResDto } from "@/api/models/MenuCategoryResDto"
import type { UserFavoriteResDto } from "@/api/models/UserFavoriteResDto"

interface BarStyleStepProps {
  onNext: () => void
}

export function BarStyleStep({ onNext }: BarStyleStepProps) {
  const [categories, setCategories] = useState<MenuCategoryResDto[]>([])
  const [moodScopeIds, setMoodScopeIds] = useState<string[]>([])
  const [selected, setSelected] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")

  // Fetch categories - par défaut avec icônes, ou selon la recherche
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setIsLoading(true)
        setError(null)

        // Si recherche, on affiche toutes les catégories (même sans icône)
        // Sinon, on affiche uniquement celles avec icône
        const response =
          await apiService.menuCategories.menuCategoryControllerFindAllV1({
            limit: 100,
            page: 1,
            isCustom: false,
            isEatable: false,
            isDrinkable: false,
            isMood: true,
            hasIcon: searchQuery ? undefined : true, // Si recherche, accepte sans icône
            q: searchQuery || undefined,
          })

        setCategories(response.data as MenuCategoryResDto[])
      } catch (err) {
        console.error("Erreur lors du chargement des catégories:", err)
        setError("Impossible de charger les catégories")
      } finally {
        setIsLoading(false)
      }
    }

    // Debounce la recherche
    const timer = setTimeout(() => {
      fetchCategories()
    }, 300)

    return () => clearTimeout(timer)
  }, [searchQuery])

  useEffect(() => {
    const preloadSelectedPreferences = async () => {
      try {
        const [scopeResponse, favoritesResponse] = await Promise.all([
          apiService.menuCategories.menuCategoryControllerFindAllV1({
            limit: 100,
            page: 1,
            isCustom: false,
            isEatable: false,
            isDrinkable: false,
            isMood: true,
          }),
          apiService.userFavorites.userFavoriteControllerFindMyFavoritesV1({
            limit: 200,
            page: 1,
          }),
        ])

        const scopeIds = (scopeResponse.data as MenuCategoryResDto[]).map(
          category => category.id
        )
        setMoodScopeIds(scopeIds)

        const favoriteCategoryIds = (
          favoritesResponse.data as UserFavoriteResDto[]
        )
          .map(favorite => favorite.menuCategoryId)
          .filter((id): id is string => Boolean(id))

        setSelected(favoriteCategoryIds.filter(id => scopeIds.includes(id)))
      } catch (err) {
        console.error(
          "Erreur lors du préchargement des préférences d'ambiance:",
          err
        )
      }
    }

    preloadSelectedPreferences()
  }, [])

  const toggle = (id: string) => {
    setSelected(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    )
  }

  const handleSubmit = async () => {
    setError(null)
    setIsSaving(true)

    try {
      const favoritesResponse =
        await apiService.userFavorites.userFavoriteControllerFindMyFavoritesV1({
          limit: 200,
          page: 1,
        })

      const favoriteCategoryIds = (
        favoritesResponse.data as UserFavoriteResDto[]
      )
        .map(favorite => favorite.menuCategoryId)
        .filter((id): id is string => Boolean(id))

      const existingInScope = favoriteCategoryIds.filter(id =>
        moodScopeIds.includes(id)
      )
      const toAdd = selected.filter(id => !existingInScope.includes(id))
      const toRemove = existingInScope.filter(id => !selected.includes(id))

      await Promise.all([
        ...toAdd.map(menuCategoryId =>
          apiService.userFavorites.userFavoriteControllerToggleV1({
            requestBody: { menuCategoryId },
          })
        ),
        ...toRemove.map(menuCategoryId =>
          apiService.userFavorites.userFavoriteControllerToggleV1({
            requestBody: { menuCategoryId },
          })
        ),
      ])

      onNext()
    } catch (err) {
      console.error(
        "Erreur lors de la sauvegarde des préférences d'ambiance:",
        err
      )
      setError("Impossible d'enregistrer vos préférences. Veuillez réessayer.")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="flex flex-col h-full p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-6"
      >
        <h2 className="text-2xl font-bold mb-2">Vos préférences</h2>
        <p className="text-muted-foreground">
          Sélectionnez vos catégories préférées ou recherchez-en d'autres
        </p>
      </motion.div>

      {/* Search Bar */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
        <Input
          type="text"
          placeholder="Rechercher une catégorie..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {isLoading && (
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      )}

      {error && (
        <div className="flex-1 flex items-center justify-center">
          <p className="text-destructive">{error}</p>
        </div>
      )}

      {!isLoading && !error && categories.length === 0 && (
        <div className="flex-1 flex items-center justify-center">
          <p className="text-muted-foreground">Aucune catégorie disponible</p>
        </div>
      )}

      {!isLoading && !error && categories.length > 0 && (
        <>
          <div className="flex flex-wrap gap-2 flex-1 overflow-y-auto pb-4">
            {categories.map(category => (
              <motion.button
                key={category.id}
                whileTap={{ scale: 0.95 }}
                onClick={() => toggle(category.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border transition-all
                            ${
                              selected.includes(category.id)
                                ? "border-primary bg-primary text-primary-foreground shadow-sm"
                                : "border-gray-300 bg-white hover:border-gray-400 hover:bg-gray-50"
                            }`}
              >
                {category.icon && (
                  <span className="text-lg">{category.icon}</span>
                )}
                <span className="text-sm font-medium">{category.name}</span>
              </motion.button>
            ))}
          </div>

          <div className="pt-4 mt-auto">
            <Button
              onClick={handleSubmit}
              className="w-full h-12 text-lg"
              disabled={isSaving}
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : null}
              Terminer ({selected.length})
            </Button>
            <Button
              variant="ghost"
              onClick={onNext}
              className="w-full mt-2"
              disabled={isSaving}
            >
              Passer
            </Button>
          </div>
        </>
      )}
    </div>
  )
}
