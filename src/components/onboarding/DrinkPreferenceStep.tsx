import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { motion } from "framer-motion"
import { useState, useEffect } from "react"
import { Loader2, Search } from "lucide-react"
import { apiService } from "@/services/api"
import type { MenuCategoryResDto } from "@/api/models/MenuCategoryResDto"

interface DrinkPreferenceStepProps {
  onNext: () => void
}

export function DrinkPreferenceStep({ onNext }: DrinkPreferenceStepProps) {
  const [drinks, setDrinks] = useState<MenuCategoryResDto[]>([])
  const [selected, setSelected] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")

  // Fetch categories - par défaut avec icônes, ou selon la recherche
  useEffect(() => {
    const fetchDrinks = async () => {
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
            hasIcon: searchQuery ? undefined : true, // Si recherche, accepte sans icône
            q: searchQuery || undefined,
          })

        setDrinks(response.data as MenuCategoryResDto[])
      } catch (err) {
        console.error("Erreur lors du chargement des catégories:", err)
        setError("Impossible de charger les catégories")
      } finally {
        setIsLoading(false)
      }
    }

    // Debounce la recherche
    const timer = setTimeout(() => {
      fetchDrinks()
    }, 300)

    return () => clearTimeout(timer)
  }, [searchQuery])

  const toggle = (id: string) => {
    setSelected(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    )
  }

  const handleSubmit = () => {
    console.log("Selected Drinks:", selected)
    onNext()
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

      {!isLoading && !error && drinks.length === 0 && (
        <div className="flex-1 flex items-center justify-center">
          <p className="text-muted-foreground">
            Aucune catégorie de boisson disponible
          </p>
        </div>
      )}

      {!isLoading && !error && drinks.length > 0 && (
        <>
          <div className="flex flex-wrap gap-2 flex-1 overflow-y-auto pb-4">
            {drinks.map(drink => (
              <motion.button
                key={drink.id}
                whileTap={{ scale: 0.95 }}
                onClick={() => toggle(drink.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border transition-all
                            ${
                              selected.includes(drink.id)
                                ? "border-primary bg-primary text-primary-foreground shadow-sm"
                                : "border-gray-300 bg-white hover:border-gray-400 hover:bg-gray-50"
                            }`}
              >
                {drink.icon && <span className="text-lg">{drink.icon}</span>}
                <span className="text-sm font-medium">{drink.name}</span>
              </motion.button>
            ))}
          </div>

          <div className="pt-4 mt-auto">
            <Button onClick={handleSubmit} className="w-full h-12 text-lg">
              Continuer ({selected.length})
            </Button>
            <Button variant="ghost" onClick={onNext} className="w-full mt-2">
              Passer
            </Button>
          </div>
        </>
      )}
    </div>
  )
}
