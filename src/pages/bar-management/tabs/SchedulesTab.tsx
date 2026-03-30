import { useState, useEffect } from "react"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Loader2, Trash2, Pencil, Plus, X, Clock, Coffee } from "lucide-react"
import { apiService } from "@/services/api"
import type { ScheduleResDto } from "@/api/models/ScheduleResDto"
import type { CreateScheduleReqDto } from "@/api/models/CreateScheduleReqDto"
import { toast } from "sonner"
import { motion, AnimatePresence } from "framer-motion"

interface SchedulesTabProps {
  barId: string
}

const DAYS = [
  { day: 1, label: "Lundi" },
  { day: 2, label: "Mardi" },
  { day: 3, label: "Mercredi" },
  { day: 4, label: "Jeudi" },
  { day: 5, label: "Vendredi" },
  { day: 6, label: "Samedi" },
  { day: 0, label: "Dimanche" },
]

const EMPTY_FORM = {
  start_hour: "12:00",
  end_hour: "23:00",
  happy_hour_start: "",
  happy_hour_end: "",
  name: "",
  description: "",
}

function formatTime(time: string | undefined | null): string {
  if (!time) return ""
  // Strip seconds from HH:MM:SS
  return time.slice(0, 5)
}

export function SchedulesTab({ barId }: SchedulesTabProps) {
  const [schedules, setSchedules] = useState<ScheduleResDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [editingSchedule, setEditingSchedule] = useState<ScheduleResDto | null>(
    null
  )
  const [addingDay, setAddingDay] = useState<number | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState<string | null>(null)

  const [form, setForm] = useState(EMPTY_FORM)

  const fetchSchedules = async () => {
    setIsLoading(true)
    try {
      const res = await apiService.schedules.scheduleControllerFindAllV1({
        limit: 100,
        page: 1,
      })
      const all = (res as unknown as { data: ScheduleResDto[] }).data ?? []
      setSchedules(all.filter(s => s.bar_id === barId))
    } catch (error) {
      console.error("Failed to fetch schedules", error)
      toast.error("Impossible de charger les horaires")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchSchedules()
  }, [barId])

  const openAddForm = (day: number) => {
    setEditingSchedule(null)
    setAddingDay(day)
    setForm(EMPTY_FORM)
  }

  const openEditForm = (schedule: ScheduleResDto) => {
    setAddingDay(null)
    setEditingSchedule(schedule)
    setForm({
      start_hour: formatTime(schedule.start_hour),
      end_hour: formatTime(schedule.end_hour),
      happy_hour_start: formatTime(schedule.happy_hour_start) ?? "",
      happy_hour_end: formatTime(schedule.happy_hour_end) ?? "",
      name: schedule.name ?? "",
      description: schedule.description ?? "",
    })
  }

  const closeForm = () => {
    setEditingSchedule(null)
    setAddingDay(null)
    setForm(EMPTY_FORM)
  }

  const handleCreate = async () => {
    if (!form.start_hour || !form.end_hour || addingDay === null) return
    setIsSaving(true)
    try {
      const payload: CreateScheduleReqDto = {
        bar_id: barId,
        day: addingDay,
        start_hour: form.start_hour,
        end_hour: form.end_hour,
        happy_hour_start: form.happy_hour_start || undefined,
        happy_hour_end: form.happy_hour_end || undefined,
        name: form.name || undefined,
        description: form.description || undefined,
      }
      await apiService.schedules.scheduleControllerCreateV1({
        requestBody: payload,
      })
      toast.success("Horaire créé avec succès")
      closeForm()
      fetchSchedules()
    } catch (error) {
      console.error("Create schedule failed", error)
      toast.error("Erreur lors de la création de l'horaire")
    } finally {
      setIsSaving(false)
    }
  }

  const handleUpdate = async () => {
    if (!editingSchedule || !form.start_hour || !form.end_hour) return
    setIsSaving(true)
    try {
      await apiService.schedules.httpRequest.request({
        method: "PATCH",
        url: "/api/v1/schedules/{id}",
        path: { id: editingSchedule.id },
        body: {
          start_hour: form.start_hour,
          end_hour: form.end_hour,
          happy_hour_start: form.happy_hour_start || undefined,
          happy_hour_end: form.happy_hour_end || undefined,
          name: form.name || undefined,
          description: form.description || undefined,
        },
        mediaType: "application/json",
      })
      toast.success("Horaire mis à jour avec succès")
      closeForm()
      fetchSchedules()
    } catch (error) {
      console.error("Update schedule failed", error)
      toast.error("Erreur lors de la mise à jour de l'horaire")
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (scheduleId: string) => {
    if (!confirm("Voulez-vous vraiment supprimer cet horaire ?")) return
    setIsDeleting(scheduleId)
    try {
      await apiService.schedules.httpRequest.request({
        method: "DELETE",
        url: "/api/v1/schedules/{id}",
        path: { id: scheduleId },
      })
      toast.success("Horaire supprimé")
      setSchedules(prev => prev.filter(s => s.id !== scheduleId))
      if (editingSchedule?.id === scheduleId) closeForm()
    } catch (error) {
      console.error("Delete schedule failed", error)
      toast.error("Impossible de supprimer l'horaire")
    } finally {
      setIsDeleting(null)
    }
  }

  return (
    <Card className="border-none shadow-none bg-transparent">
      <CardHeader className="px-0 pt-0">
        <div>
          <CardTitle className="text-xl font-bold">
            Horaires d'ouverture
          </CardTitle>
          <CardDescription>
            Gérez les horaires hebdomadaires de votre établissement.
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="px-0">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center p-12 gap-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Chargement...</p>
          </div>
        ) : (
          <div className="space-y-3">
            {DAYS.map(({ day, label }) => {
              const schedule = schedules.find(s => s.day === day)
              const isEditing = editingSchedule?.day === day
              const isAdding = addingDay === day
              const isThisFormOpen = isEditing || isAdding

              return (
                <div key={day} className="space-y-2">
                  {/* Day row */}
                  <div
                    className={`flex items-center justify-between p-4 rounded-lg border transition-colors ${
                      isThisFormOpen
                        ? "border-primary/50 bg-primary/5"
                        : "border-border bg-card"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-semibold w-24 shrink-0">
                        {label}
                      </span>

                      {schedule ? (
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge
                            variant="secondary"
                            className="flex items-center gap-1 text-xs"
                          >
                            <Clock className="h-3 w-3" />
                            {formatTime(schedule.start_hour)} –{" "}
                            {formatTime(schedule.end_hour)}
                          </Badge>
                          {schedule.happy_hour_start &&
                            schedule.happy_hour_end && (
                              <Badge
                                variant="outline"
                                className="flex items-center gap-1 text-xs text-amber-600 border-amber-400"
                              >
                                <Coffee className="h-3 w-3" />
                                Happy Hour{" "}
                                {formatTime(schedule.happy_hour_start)} –{" "}
                                {formatTime(schedule.happy_hour_end)}
                              </Badge>
                            )}
                        </div>
                      ) : (
                        <span className="text-sm text-muted-foreground italic">
                          Fermé
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {schedule ? (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-foreground"
                            onClick={() =>
                              isEditing ? closeForm() : openEditForm(schedule)
                            }
                          >
                            {isEditing ? (
                              <X className="h-4 w-4" />
                            ) : (
                              <Pencil className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:bg-destructive/10"
                            onClick={() => handleDelete(schedule.id)}
                            disabled={isDeleting === schedule.id}
                          >
                            {isDeleting === schedule.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </Button>
                        </>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 gap-1 text-muted-foreground hover:text-foreground"
                          onClick={() =>
                            isAdding ? closeForm() : openAddForm(day)
                          }
                        >
                          {isAdding ? (
                            <>
                              <X className="h-4 w-4" /> Annuler
                            </>
                          ) : (
                            <>
                              <Plus className="h-4 w-4" /> Ajouter
                            </>
                          )}
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Inline form for this day */}
                  <AnimatePresence>
                    {isThisFormOpen && (
                      <motion.div
                        key={`form-${day}`}
                        initial={{ height: 0, opacity: 0, overflow: "hidden" }}
                        animate={{
                          height: "auto",
                          opacity: 1,
                          overflow: "visible",
                        }}
                        exit={{ height: 0, opacity: 0, overflow: "hidden" }}
                        transition={{ duration: 0.2 }}
                      >
                        <Card className="ml-4 border-primary/30">
                          <CardHeader className="pb-3">
                            <CardTitle className="text-base">
                              {isEditing
                                ? `Modifier — ${label}`
                                : `Ajouter un horaire — ${label}`}
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            {/* Open hours */}
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label htmlFor={`start-${day}`}>
                                  Heure d'ouverture{" "}
                                  <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                  id={`start-${day}`}
                                  type="time"
                                  value={form.start_hour}
                                  onChange={e =>
                                    setForm(f => ({
                                      ...f,
                                      start_hour: e.target.value,
                                    }))
                                  }
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor={`end-${day}`}>
                                  Heure de fermeture{" "}
                                  <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                  id={`end-${day}`}
                                  type="time"
                                  value={form.end_hour}
                                  onChange={e =>
                                    setForm(f => ({
                                      ...f,
                                      end_hour: e.target.value,
                                    }))
                                  }
                                />
                              </div>
                            </div>

                            {/* Happy hours */}
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label htmlFor={`hh-start-${day}`}>
                                  Début happy hour{" "}
                                  <span className="text-muted-foreground text-xs">
                                    (optionnel)
                                  </span>
                                </Label>
                                <Input
                                  id={`hh-start-${day}`}
                                  type="time"
                                  value={form.happy_hour_start}
                                  onChange={e =>
                                    setForm(f => ({
                                      ...f,
                                      happy_hour_start: e.target.value,
                                    }))
                                  }
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor={`hh-end-${day}`}>
                                  Fin happy hour{" "}
                                  <span className="text-muted-foreground text-xs">
                                    (optionnel)
                                  </span>
                                </Label>
                                <Input
                                  id={`hh-end-${day}`}
                                  type="time"
                                  value={form.happy_hour_end}
                                  onChange={e =>
                                    setForm(f => ({
                                      ...f,
                                      happy_hour_end: e.target.value,
                                    }))
                                  }
                                />
                              </div>
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                              <Button variant="outline" onClick={closeForm}>
                                Annuler
                              </Button>
                              <Button
                                onClick={
                                  isEditing ? handleUpdate : handleCreate
                                }
                                disabled={isSaving}
                              >
                                {isSaving && (
                                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                )}
                                {isSaving
                                  ? "Enregistrement..."
                                  : isEditing
                                    ? "Enregistrer"
                                    : "Confirmer"}
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
