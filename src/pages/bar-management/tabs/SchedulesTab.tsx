import React, { useState, useEffect } from "react"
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
import { format, parse } from "date-fns"
import { getOffsetPageItems } from "@/lib/pagination"

type SchedulesTabProps = Readonly<{
  barId: string
}>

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
  try {
    // Normalise l'offset court "+00" → "+00:00" pour être valide en ISO 8601
    const normalized = time.replace(/([+-]\d{2})$/, "$1:00")
    // Utiliser la date du jour (et non 1970-01-01) pour appliquer le bon décalage DST
    const today = new Date().toISOString().slice(0, 10)
    const date = new Date(`${today}T${normalized}`)
    if (Number.isNaN(date.getTime())) return time.slice(0, 5)
    const hours = String(date.getHours()).padStart(2, "0")
    const minutes = String(date.getMinutes()).padStart(2, "0")
    return `${hours}:${minutes}`
  } catch {
    return time.slice(0, 5)
  }
}

function formatTimeWithOffset(time: string): string {
  if (!time) return ""
  try {
    const date = parse(time, "HH:mm", new Date())
    return format(date, "HH:mm:ssXXX")
  } catch (err) {
    console.error("Failed to format time with offset", err)
    return time
  }
}

type ScheduleFormProps = Readonly<{
  form: typeof EMPTY_FORM
  setForm: React.Dispatch<React.SetStateAction<typeof EMPTY_FORM>>
  isSaving: boolean
  onSubmit: () => void
  onCancel: () => void
  submitLabel: string
  formKey: string
}>

function ScheduleForm({
  form,
  setForm,
  isSaving,
  onSubmit,
  onCancel,
  submitLabel,
  formKey,
}: ScheduleFormProps) {
  return (
    <div className="px-4 py-4 space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor={`start-${formKey}`}>
            Ouverture <span className="text-destructive">*</span>
          </Label>
          <Input
            id={`start-${formKey}`}
            type="time"
            value={form.start_hour}
            onChange={e => setForm(f => ({ ...f, start_hour: e.target.value }))}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`end-${formKey}`}>
            Fermeture <span className="text-destructive">*</span>
          </Label>
          <Input
            id={`end-${formKey}`}
            type="time"
            value={form.end_hour}
            onChange={e => setForm(f => ({ ...f, end_hour: e.target.value }))}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`hh-start-${formKey}`}>
            Début happy hour{" "}
            <span className="text-muted-foreground text-xs">(opt.)</span>
          </Label>
          <Input
            id={`hh-start-${formKey}`}
            type="time"
            value={form.happy_hour_start}
            onChange={e =>
              setForm(f => ({ ...f, happy_hour_start: e.target.value }))
            }
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`hh-end-${formKey}`}>
            Fin happy hour{" "}
            <span className="text-muted-foreground text-xs">(opt.)</span>
          </Label>
          <Input
            id={`hh-end-${formKey}`}
            type="time"
            value={form.happy_hour_end}
            onChange={e =>
              setForm(f => ({ ...f, happy_hour_end: e.target.value }))
            }
          />
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="outline" size="sm" onClick={onCancel}>
          Annuler
        </Button>
        <Button size="sm" onClick={onSubmit} disabled={isSaving}>
          {isSaving && <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />}
          {isSaving ? "Enregistrement..." : submitLabel}
        </Button>
      </div>
    </div>
  )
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
      const all = getOffsetPageItems<ScheduleResDto>(res)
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
        start_hour: formatTimeWithOffset(form.start_hour),
        end_hour: formatTimeWithOffset(form.end_hour),
        happy_hour_start: form.happy_hour_start
          ? formatTimeWithOffset(form.happy_hour_start)
          : undefined,
        happy_hour_end: form.happy_hour_end
          ? formatTimeWithOffset(form.happy_hour_end)
          : undefined,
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
          start_hour: formatTimeWithOffset(form.start_hour),
          end_hour: formatTimeWithOffset(form.end_hour),
          happy_hour_start: form.happy_hour_start
            ? formatTimeWithOffset(form.happy_hour_start)
            : undefined,
          happy_hour_end: form.happy_hour_end
            ? formatTimeWithOffset(form.happy_hour_end)
            : undefined,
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
              const daySchedules = schedules.filter(s => s.day === day)
              const isAdding = addingDay === day

              return (
                <div
                  key={day}
                  className="rounded-lg border border-border bg-card overflow-hidden"
                >
                  {/* En-tête du jour */}
                  <div className="flex items-center justify-between px-4 py-3 border-b border-border/50">
                    <span className="font-semibold">{label}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 gap-1 text-muted-foreground hover:text-foreground"
                      onClick={() =>
                        isAdding ? closeForm() : openAddForm(day)
                      }
                    >
                      {isAdding ? (
                        <>
                          <X className="h-3.5 w-3.5" /> Annuler
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" /> Ajouter
                        </>
                      )}
                    </Button>
                  </div>

                  {/* Liste des créneaux du jour */}
                  {daySchedules.length === 0 && !isAdding ? (
                    <div className="px-4 py-3">
                      <span className="text-sm text-muted-foreground italic">
                        Fermé
                      </span>
                    </div>
                  ) : (
                    <div className="divide-y divide-border/50">
                      {daySchedules.map(schedule => {
                        const isEditingThis =
                          editingSchedule?.id === schedule.id
                        return (
                          <div key={schedule.id}>
                            {/* Ligne du créneau */}
                            <div
                              className={`flex items-center justify-between px-4 py-3 transition-colors ${isEditingThis ? "bg-primary/5" : ""}`}
                            >
                              <div className="flex flex-wrap items-center gap-2 min-w-0">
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
                                      {formatTime(
                                        schedule.happy_hour_start
                                      )} – {formatTime(schedule.happy_hour_end)}
                                    </Badge>
                                  )}
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-7 w-7 text-muted-foreground hover:text-foreground"
                                  onClick={() =>
                                    isEditingThis
                                      ? closeForm()
                                      : openEditForm(schedule)
                                  }
                                >
                                  {isEditingThis ? (
                                    <X className="h-3.5 w-3.5" />
                                  ) : (
                                    <Pencil className="h-3.5 w-3.5" />
                                  )}
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-7 w-7 text-destructive hover:bg-destructive/10"
                                  onClick={() => handleDelete(schedule.id)}
                                  disabled={isDeleting === schedule.id}
                                >
                                  {isDeleting === schedule.id ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  ) : (
                                    <Trash2 className="h-3.5 w-3.5" />
                                  )}
                                </Button>
                              </div>
                            </div>

                            {/* Formulaire d'édition inline */}
                            <AnimatePresence>
                              {isEditingThis && (
                                <motion.div
                                  key={`edit-${schedule.id}`}
                                  initial={{
                                    height: 0,
                                    opacity: 0,
                                    overflow: "hidden",
                                  }}
                                  animate={{
                                    height: "auto",
                                    opacity: 1,
                                    overflow: "visible",
                                  }}
                                  exit={{
                                    height: 0,
                                    opacity: 0,
                                    overflow: "hidden",
                                  }}
                                  transition={{ duration: 0.2 }}
                                >
                                  <ScheduleForm
                                    form={form}
                                    setForm={setForm}
                                    isSaving={isSaving}
                                    onSubmit={handleUpdate}
                                    onCancel={closeForm}
                                    submitLabel="Enregistrer"
                                    formKey={schedule.id}
                                  />
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        )
                      })}
                    </div>
                  )}

                  {/* Formulaire d'ajout inline */}
                  <AnimatePresence>
                    {isAdding && (
                      <motion.div
                        key={`add-${day}`}
                        initial={{ height: 0, opacity: 0, overflow: "hidden" }}
                        animate={{
                          height: "auto",
                          opacity: 1,
                          overflow: "visible",
                        }}
                        exit={{ height: 0, opacity: 0, overflow: "hidden" }}
                        transition={{ duration: 0.2 }}
                      >
                        <div className="border-t border-primary/30 bg-primary/5">
                          <ScheduleForm
                            form={form}
                            setForm={setForm}
                            isSaving={isSaving}
                            onSubmit={handleCreate}
                            onCancel={closeForm}
                            submitLabel="Confirmer"
                            formKey={`add-${day}`}
                          />
                        </div>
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
