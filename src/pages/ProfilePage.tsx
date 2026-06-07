import { useEffect, useMemo, useState } from "react"
import {
  LogOut,
  Mail,
  Calendar,
  Loader2,
  Sun,
  Moon,
  Monitor,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/hooks/useAuth"
import { useIsMobile } from "@/hooks/use-mobile"
import { apiService } from "@/services/api"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import { useTheme } from "@/contexts/ThemeContext"
import type { MenuCategoryResDto } from "@/api/models/MenuCategoryResDto"
import type { UserFavoriteResDto } from "@/api/models/UserFavoriteResDto"

export default function ProfilePage() {
  const { user, logout } = useAuth()
  const isMobile = useIsMobile()
  const [drinkCategories, setDrinkCategories] = useState<MenuCategoryResDto[]>(
    []
  )
  const [moodCategories, setMoodCategories] = useState<MenuCategoryResDto[]>([])
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([])
  const [isLoadingPreferences, setIsLoadingPreferences] = useState(false)
  const [isSavingCategoryId, setIsSavingCategoryId] = useState<string | null>(
    null
  )
  const [preferencesError, setPreferencesError] = useState<string | null>(null)
  const [preferencesSuccess, setPreferencesSuccess] = useState<string | null>(
    null
  )
  const [isPreferencesOpen, setIsPreferencesOpen] = useState(false)
  const [isMailSubscribed, setIsMailSubscribed] = useState(false)
  const { theme, setTheme } = useTheme()

  const ThemeIcon = theme === "dark" ? Moon : theme === "light" ? Sun : Monitor

  useEffect(() => {
    setIsMailSubscribed(user?.isMailListSubscribed ?? false)
  }, [user?.isMailListSubscribed])

  const handleToggleMailList = async () => {
    const newValue = !isMailSubscribed
    setIsMailSubscribed(newValue)
    try {
      await apiService.users.userControllerUpdateUserV1({
        id: user!.id,
        requestBody: { isMailListSubscribed: newValue },
      })
      toast.success(
        newValue ? "Abonné à la newsletter" : "Désabonné de la newsletter"
      )
    } catch {
      setIsMailSubscribed(!newValue)
      toast.error("Erreur lors de la mise à jour")
    }
  }

  const hasPreferences = useMemo(
    () => drinkCategories.length > 0 || moodCategories.length > 0,
    [drinkCategories, moodCategories]
  )

  useEffect(() => {
    const loadPreferences = async () => {
      if (!user?.id) return

      setIsLoadingPreferences(true)
      setPreferencesError(null)

      try {
        const [drinkResponse, moodResponse, favoriteResponse] =
          await Promise.all([
            apiService.menuCategories.menuCategoryControllerFindAllV1({
              limit: 100,
              page: 1,
              isCustom: false,
              isDrinkable: true,
            }),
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

        setDrinkCategories(drinkResponse.data as MenuCategoryResDto[])
        setMoodCategories(moodResponse.data as MenuCategoryResDto[])

        const favoriteIds = (favoriteResponse.data as UserFavoriteResDto[])
          .map(favorite => favorite.menuCategoryId)
          .filter((id): id is string => Boolean(id))

        setSelectedCategoryIds(favoriteIds)
      } catch (error) {
        console.error("Erreur lors du chargement des préférences:", error)
        setPreferencesError(
          "Impossible de charger vos préférences pour le moment."
        )
      } finally {
        setIsLoadingPreferences(false)
      }
    }

    loadPreferences()
  }, [user?.id])

  const togglePreference = async (categoryId: string) => {
    setPreferencesError(null)
    setPreferencesSuccess(null)
    setIsSavingCategoryId(categoryId)

    try {
      const response =
        await apiService.userFavorites.userFavoriteControllerToggleV1({
          requestBody: { menuCategoryId: categoryId },
        })

      setSelectedCategoryIds(previous =>
        response.favorited
          ? Array.from(new Set([...previous, categoryId]))
          : previous.filter(id => id !== categoryId)
      )

      setPreferencesSuccess("Préférences mises à jour.")
    } catch (error) {
      console.error("Erreur lors de la mise à jour des préférences:", error)
      setPreferencesError(
        "La mise à jour des préférences a échoué. Veuillez réessayer."
      )
    } finally {
      setIsSavingCategoryId(null)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map(n => n[0])
      .join("")
      .toUpperCase()
  }

  const rootClass = isMobile
    ? "container mx-auto px-4 py-6 space-y-6"
    : "flex-1 min-h-0 overflow-y-auto"

  const innerClass = isMobile
    ? ""
    : "max-w-3xl mx-auto px-4 md:px-8 pt-8 pb-12 space-y-6"

  return (
    <div className={rootClass}>
      <div className={innerClass}>
        {/* En-tête du profil */}
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold">Mon Profil</h1>
          <p className="text-muted-foreground">
            Gérez vos informations et paramètres
          </p>
        </div>

        {/* Section informations personnelles */}
        <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
          <CardHeader className="pb-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
              <div className="flex items-center space-x-4 w-full sm:w-auto">
                <Avatar className="h-20 w-20 flex-shrink-0">
                  <AvatarImage src={user?.image} alt={user?.username} />
                  <AvatarFallback className="text-lg font-semibold">
                    {user?.username ? getInitials(user.username) : "U"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-center space-y-1 sm:space-y-0 sm:space-x-2 mb-2">
                    <h2 className="text-2xl font-bold truncate">
                      {user?.username || "Utilisateur"}
                    </h2>
                    <Badge variant="secondary" className="text-xs w-fit">
                      Membre
                    </Badge>
                  </div>
                  <div className="flex items-center space-x-1 text-muted-foreground">
                    <Mail className="h-4 w-4 flex-shrink-0" />
                    <span className="text-sm truncate">
                      {user?.email || "email@example.com"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {user?.bio && (
              <div className="bg-white/50 rounded-lg p-3">
                <p className="text-sm text-muted-foreground mb-1">À propos</p>
                <p className="text-sm">{user.bio}</p>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-muted-foreground">Membre depuis</p>
                  <p className="font-medium">
                    {user?.createdAt ? formatDate(user.createdAt) : "N/A"}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section paramètres et options */}
        <div className="space-y-4">
          <h3 className="text-xl font-semibold">Paramètres</h3>
          <div className="grid gap-4">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Mail className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-lg">Notifications</CardTitle>
                      <CardDescription>
                        Recevoir les notifications par mail
                      </CardDescription>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleMailList}
                    className={cn(
                      "w-11 h-6 rounded-full transition-colors relative shrink-0",
                      isMailSubscribed ? "bg-primary" : "bg-muted"
                    )}
                  >
                    <span
                      className={cn(
                        "block w-4 h-4 rounded-full bg-white absolute top-1 transition-transform",
                        isMailSubscribed
                          ? "translate-x-[22px]"
                          : "translate-x-1"
                      )}
                    />
                  </button>
                </div>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <ThemeIcon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-lg">Thème</CardTitle>
                      <CardDescription>
                        Choisissez l&apos;apparence de l&apos;application
                      </CardDescription>
                    </div>
                  </div>
                  <Select value={theme} onValueChange={setTheme}>
                    <SelectTrigger className="w-[130px] shrink-0">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="light">
                        <div className="flex items-center gap-2">
                          <Sun className="h-4 w-4" />
                          Clair
                        </div>
                      </SelectItem>
                      <SelectItem value="dark">
                        <div className="flex items-center gap-2">
                          <Moon className="h-4 w-4" />
                          Sombre
                        </div>
                      </SelectItem>
                      <SelectItem value="system">
                        <div className="flex items-center gap-2">
                          <Monitor className="h-4 w-4" />
                          Système
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
            </Card>
          </div>
        </div>

        <Separator />

        {/* Section préférences utilisateur */}
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-3">
              <div>
                <CardTitle>Préférences</CardTitle>
                <CardDescription>
                  Modifiez vos goûts à tout moment après l&apos;onboarding.
                </CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsPreferencesOpen(previous => !previous)}
              >
                {isPreferencesOpen ? "Replier" : "Déplier"}
              </Button>
            </div>
          </CardHeader>
          {isPreferencesOpen && (
            <CardContent className="space-y-4">
              {isLoadingPreferences && (
                <div className="flex items-center gap-2 text-muted-foreground text-sm">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Chargement des préférences...
                </div>
              )}

              {preferencesError && (
                <p className="text-sm text-destructive">{preferencesError}</p>
              )}
              {preferencesSuccess && (
                <p className="text-sm text-green-600">{preferencesSuccess}</p>
              )}

              {!isLoadingPreferences &&
                !hasPreferences &&
                !preferencesError && (
                  <p className="text-sm text-muted-foreground">
                    Aucune catégorie disponible pour le moment.
                  </p>
                )}

              {!isLoadingPreferences && drinkCategories.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium">Boissons</p>
                  <div className="flex flex-wrap gap-2">
                    {drinkCategories.map(category => {
                      const isSelected = selectedCategoryIds.includes(
                        category.id
                      )
                      const isSaving = isSavingCategoryId === category.id
                      return (
                        <Button
                          key={category.id}
                          variant={isSelected ? "default" : "outline"}
                          size="sm"
                          disabled={isSaving}
                          onClick={() => togglePreference(category.id)}
                        >
                          {isSaving ? (
                            <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                          ) : null}
                          {category.icon ? `${category.icon} ` : ""}
                          {category.name}
                        </Button>
                      )
                    })}
                  </div>
                </div>
              )}

              {!isLoadingPreferences && moodCategories.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium">Ambiances</p>
                  <div className="flex flex-wrap gap-2">
                    {moodCategories.map(category => {
                      const isSelected = selectedCategoryIds.includes(
                        category.id
                      )
                      const isSaving = isSavingCategoryId === category.id
                      return (
                        <Button
                          key={category.id}
                          variant={isSelected ? "default" : "outline"}
                          size="sm"
                          disabled={isSaving}
                          onClick={() => togglePreference(category.id)}
                        >
                          {isSaving ? (
                            <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                          ) : null}
                          {category.icon ? `${category.icon} ` : ""}
                          {category.name}
                        </Button>
                      )
                    })}
                  </div>
                </div>
              )}
            </CardContent>
          )}
        </Card>

        {/* Section déconnexion */}
        <Card className="border-destructive/20">
          <CardHeader className="pb-3">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-destructive/10 rounded-lg">
                <LogOut className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <CardTitle className="text-lg text-destructive">
                  Déconnexion
                </CardTitle>
                <CardDescription>
                  Se déconnecter de votre compte
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Button variant="destructive" className="w-full" onClick={logout}>
              <LogOut className="h-4 w-4 mr-2" />
              Se déconnecter
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
