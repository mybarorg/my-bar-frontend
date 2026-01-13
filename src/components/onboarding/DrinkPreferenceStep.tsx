import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"
import { useState, useEffect } from "react"
import { Check, Loader2 } from "lucide-react"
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

  useEffect(() => {
    const fetchDrinks = async () => {
      try {
        setIsLoading(true)
        setError(null)

        // Requête avec filtre is_drinkable=True et icon not null
        const response =
          await apiService.menuCategories.menuCategoryControllerFindAllV1({
            limit: 100,
            page: 1,
            isDrinkable: true,
            isCustom: false,
            isEatable: false,
            hasIcon: true,
          })

        setDrinks(response.data as MenuCategoryResDto[])
      } catch (err) {
        console.error("Erreur lors du chargement des catégories:", err)
        setError("Impossible de charger les catégories de boissons")
      } finally {
        setIsLoading(false)
      }
    }

    fetchDrinks()
  }, [])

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
        <h2 className="text-2xl font-bold mb-2">Vos boissons préférées ?</h2>
        <p className="text-muted-foreground">
          Dites-nous ce que vous aimez boire pour personnaliser votre
          expérience.
        </p>
      </motion.div>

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
          <div className="grid grid-cols-2 gap-4 flex-1 overflow-y-auto pb-4">
            {drinks.map(drink => (
              <motion.button
                key={drink.id}
                whileTap={{ scale: 0.95 }}
                onClick={() => toggle(drink.id)}
                className={`relative p-4 rounded-xl border-2 flex flex-col items-center justify-center space-y-2 transition-colors
                            ${
                              selected.includes(drink.id)
                                ? "border-primary bg-primary/5"
                                : "border-muted bg-card hover:border-gray-300"
                            }`}
              >
                <span className="text-4xl">{drink.icon}</span>
                <span className="font-medium">{drink.name}</span>
                {selected.includes(drink.id) && (
                  <div className="absolute top-2 right-2 bg-primary text-primary-foreground rounded-full p-0.5">
                    <Check size={12} />
                  </div>
                )}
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
