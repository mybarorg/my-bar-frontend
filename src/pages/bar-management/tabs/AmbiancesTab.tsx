import { useState, useEffect } from "react"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Loader2 } from "lucide-react"
import { apiService } from "@/services/api"
import { toast } from "sonner"
import { Search } from "@/components/Search"
import type { MenuCategoryResDto } from "@/api/models/MenuCategoryResDto"
import type { BarMoodResDto } from "@/api/models/BarMoodResDto"

interface AmbiancesTabProps {
  barId: string
}

export function AmbiancesTab({ barId }: AmbiancesTabProps) {
  const [availableMoods, setAvailableMoods] = useState<MenuCategoryResDto[]>([])
  const [assignedMoods, setAssignedMoods] = useState<BarMoodResDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadingMoodId, setLoadingMoodId] = useState<string | null>(null)

  const [filterQuery, setFilterQuery] = useState("")
  const [debouncedFilterQuery, setDebouncedFilterQuery] = useState("")

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedFilterQuery(filterQuery)
    }, 500)
    return () => clearTimeout(timer)
  }, [filterQuery])

  useEffect(() => {
    const fetchAvailable = async () => {
      setIsLoading(true)
      try {
        const moodsRes =
          await apiService.menuCategories.menuCategoryControllerFindAllV1({
            isMood: true,
            limit: 100,
            q: debouncedFilterQuery || undefined,
          })
        const itemsPaginated = moodsRes as unknown as {
          data: MenuCategoryResDto[]
        }
        setAvailableMoods(itemsPaginated.data ?? [])
      } catch (error) {
        console.error("Erreur lors de la récupération des ambiances", error)
        toast.error("Impossible de charger les ambiances")
      } finally {
        setIsLoading(false)
      }
    }
    fetchAvailable()
  }, [debouncedFilterQuery])

  useEffect(() => {
    if (!barId) return
    const fetchAssigned = async () => {
      try {
        const assignedRes =
          await apiService.barMoods.barMoodControllerFindByBarV1({
            barId,
            limit: 100,
          })
        const assignedPaginated = assignedRes as unknown as {
          data: BarMoodResDto[]
        }
        setAssignedMoods(assignedPaginated.data ?? [])
      } catch (error) {
        console.error("Erreur lors de la récupération des assigns", error)
      }
    }
    fetchAssigned()
  }, [barId])

  const toggleMood = async (mood: MenuCategoryResDto) => {
    if (!barId) return

    const existingAssignment = assignedMoods.find(m => m.categoryId === mood.id)

    setLoadingMoodId(mood.id)
    try {
      if (existingAssignment) {
        // Enlever
        await apiService.barMoods.barMoodControllerDeleteV1({
          id: existingAssignment.id,
        })
        setAssignedMoods(prev =>
          prev.filter(m => m.id !== existingAssignment.id)
        )
      } else {
        // Ajouter
        const newAssignment =
          await apiService.barMoods.barMoodControllerCreateV1({
            requestBody: {
              barId,
              categoryId: mood.id,
            },
          })
        setAssignedMoods(prev => [
          ...prev,
          newAssignment as unknown as BarMoodResDto,
        ])
      }
    } catch (error) {
      console.error("Failed to toggle mood", error)
      toast.error("Erreur lors de la modification de l'ambiance")
    } finally {
      setLoadingMoodId(null)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ambiances du bar</CardTitle>
        <CardDescription>
          Sélectionnez les ambiances qui décrivent le mieux l'atmosphère de
          votre établissement.
        </CardDescription>
        <div className="mt-4">
          <Search
            value={filterQuery}
            onChange={setFilterQuery}
            placeholder="Rechercher une ambiance précise..."
            className="shadow-sm border-gray-200"
          />
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : availableMoods.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            Aucune ambiance ne correspond à votre recherche.
          </p>
        ) : (
          <div className="flex flex-wrap gap-3 mt-4">
            {availableMoods.map(mood => {
              const isAssigned = assignedMoods.some(
                m => m.categoryId === mood.id
              )
              const isToggling = loadingMoodId === mood.id

              return (
                <Button
                  key={mood.id}
                  variant={isAssigned ? "default" : "outline"}
                  className="rounded-full flex items-center gap-2 h-auto py-2"
                  onClick={() => toggleMood(mood)}
                  disabled={isToggling}
                >
                  {isToggling && <Loader2 className="h-3 w-3 animate-spin" />}
                  {mood.icon && <span className="mr-1">{mood.icon}</span>}
                  {mood.name}
                </Button>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
