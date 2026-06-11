import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { ArrowLeft, Loader2, CheckCircle2, AlertCircle, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useIsMobile } from "@/hooks/use-mobile"
import { apiService } from "@/services/api"
import { cn } from "@/lib/utils"
import { CitySelector, type CityData } from "@/components/CitySelector"

export default function SuggestBarPage() {
  const navigate = useNavigate()
  const isMobile = useIsMobile()
  const [name, setName] = useState("")
  const [selectedCityName, setSelectedCityName] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [alert, setAlert] = useState<{
    type: "success" | "error"
    message: string
  } | null>(null)

  const handleSubmit = async () => {
    if (!name.trim() || !selectedCityName) return
    setIsSubmitting(true)
    setAlert(null)
    try {
      await apiService.barRequests.barRequestControllerCreateV1({
        requestBody: { name: name.trim(), city: selectedCityName },
      })
      setAlert({
        type: "success",
        message: `Votre suggestion pour "${name.trim()}" à ${selectedCityName} a bien été envoyée. Merci !`,
      })
    } catch {
      setAlert({
        type: "error",
        message: "Une erreur est survenue. Veuillez réessayer.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const isValid = name.trim().length > 0 && selectedCityName.length > 0

  if (isMobile) {
    return (
      <div className="min-h-screen bg-background pb-8">
        <div className="sticky top-0 z-20 bg-background/80 backdrop-blur-md border-b">
          <div className="flex items-center p-4 gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate(-1)}
              className="-ml-2"
            >
              <ArrowLeft className="h-6 w-6" />
            </Button>
            <div>
              <h1 className="font-bold text-lg">Suggérer un bar</h1>
              <p className="text-xs text-muted-foreground">
                Proposer un nouvel établissement
              </p>
            </div>
          </div>
        </div>

        <div className="p-5 max-w-md mx-auto space-y-6">
          {alert && (
            <div
              className={cn(
                "flex items-start gap-3 rounded-xl border p-4 shadow-sm animate-in fade-in duration-200",
                alert.type === "success"
                  ? "bg-emerald-50 border-emerald-200 dark:bg-emerald-950 dark:border-emerald-800"
                  : "bg-red-50 border-red-200 dark:bg-red-950 dark:border-red-800"
              )}
            >
              {alert.type === "success" ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
              )}
              <div className="flex-1 min-w-0">
                <p
                  className={cn(
                    "text-sm",
                    alert.type === "success"
                      ? "text-emerald-800 dark:text-emerald-200"
                      : "text-red-800 dark:text-red-200"
                  )}
                >
                  {alert.message}
                </p>
              </div>
              <button
                onClick={() => setAlert(null)}
                className={cn(
                  "p-1 rounded-md shrink-0",
                  alert.type === "success"
                    ? "hover:bg-emerald-200 dark:hover:bg-emerald-800"
                    : "hover:bg-red-200 dark:hover:bg-red-800"
                )}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          <Card>
            <CardContent className="p-5 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="bar-name">Nom du bar</Label>
                <Input
                  id="bar-name"
                  placeholder="Ex: Le Bao Bar"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  maxLength={255}
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-2">
                <Label>Ville</Label>
                {selectedCityName ? (
                  <div className="flex items-center justify-between p-3 border rounded-lg bg-secondary/10">
                    <Badge variant="secondary" className="text-sm">
                      {selectedCityName}
                    </Badge>
                    <button
                      type="button"
                      className="text-xs font-medium text-primary underline"
                      onClick={() => setSelectedCityName("")}
                    >
                      Modifier
                    </button>
                  </div>
                ) : (
                  <CitySelector
                    onCitySelected={(city: CityData) =>
                      setSelectedCityName(city.name)
                    }
                  />
                )}
              </div>
            </CardContent>
          </Card>

          <Button
            className="w-full h-12 text-lg"
            onClick={handleSubmit}
            disabled={!isValid || isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Envoi...
              </>
            ) : (
              "Envoyer la suggestion"
            )}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 min-h-0 overflow-y-auto">
      <div className="max-w-lg mx-auto px-4 md:px-8 pt-10 pb-12 space-y-8">
        <div>
          <h1 className="text-2xl font-bold">Suggérer un bar</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Proposez un établissement qui ne figure pas encore sur My Bar
          </p>
        </div>

        {alert && (
          <div
            className={cn(
              "flex items-start gap-3 rounded-xl border p-4 shadow-sm animate-in fade-in duration-200",
              alert.type === "success"
                ? "bg-emerald-50 border-emerald-200 dark:bg-emerald-950 dark:border-emerald-800"
                : "bg-red-50 border-red-200 dark:bg-red-950 dark:border-red-800"
            )}
          >
            {alert.type === "success" ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
            )}
            <div className="flex-1 min-w-0">
              <p
                className={cn(
                  "text-sm font-semibold",
                  alert.type === "success"
                    ? "text-emerald-800 dark:text-emerald-200"
                    : "text-red-800 dark:text-red-200"
                )}
              >
                {alert.type === "success" ? "Merci !" : "Erreur"}
              </p>
              <p
                className={cn(
                  "text-sm mt-0.5",
                  alert.type === "success"
                    ? "text-emerald-700 dark:text-emerald-300"
                    : "text-red-700 dark:text-red-300"
                )}
              >
                {alert.message}
              </p>
            </div>
            <button
              onClick={() => setAlert(null)}
              className={cn(
                "p-1 rounded-md shrink-0",
                alert.type === "success"
                  ? "hover:bg-emerald-200 dark:hover:bg-emerald-800"
                  : "hover:bg-red-200 dark:hover:bg-red-800"
              )}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <Card>
          <CardContent className="p-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="bar-name-dt">Nom du bar</Label>
              <Input
                id="bar-name-dt"
                placeholder="Ex: Le Bao Bar"
                value={name}
                onChange={e => setName(e.target.value)}
                maxLength={255}
                disabled={isSubmitting}
                className="h-11"
              />
            </div>

            <div className="space-y-2">
              <Label>Ville</Label>
              {selectedCityName ? (
                <div className="flex items-center justify-between p-3 border rounded-lg bg-secondary/10">
                  <Badge variant="secondary" className="text-sm">
                    {selectedCityName}
                  </Badge>
                  <button
                    type="button"
                    className="text-xs font-medium text-primary underline"
                    onClick={() => setSelectedCityName("")}
                  >
                    Modifier
                  </button>
                </div>
              ) : (
                <CitySelector
                  onCitySelected={(city: CityData) =>
                    setSelectedCityName(city.name)
                  }
                />
              )}
            </div>
          </CardContent>
        </Card>

        <Button
          className="w-full h-12 text-lg"
          onClick={handleSubmit}
          disabled={!isValid || isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Envoi...
            </>
          ) : (
            "Envoyer la suggestion"
          )}
        </Button>
      </div>
    </div>
  )
}
