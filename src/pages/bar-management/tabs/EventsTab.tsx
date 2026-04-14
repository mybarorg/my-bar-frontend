import { useState, useEffect, useRef } from "react"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Loader2,
  Trash2,
  Plus,
  CalendarDays,
  Link as LinkIcon,
  Users,
  X,
  Pencil,
  Clock,
  PlayCircle,
  CheckCircle2,
  ScanLine,
} from "lucide-react"
import { apiService } from "@/services/api"
import type { EventResDto } from "@/api/models/EventResDto"
import type { CreateEventReqDto } from "@/api/models/CreateEventReqDto"
import type { UpdateEventReqDto } from "@/api/models/UpdateEventReqDto"
import { toast } from "sonner"
import { format } from "date-fns"
import { fr } from "date-fns/locale"
import { motion, AnimatePresence } from "framer-motion"
import { QrScannerSheet } from "../components/QrScannerSheet"

interface EventsTabProps {
  barId: string
}

// Helper: split ISO into date + time parts for form fields
function splitDatetime(iso: string): { date: string; time: string } {
  const d = new Date(iso)
  return {
    date: format(d, "yyyy-MM-dd"),
    time: format(d, "HH:mm"),
  }
}

// Helper: combine date + time parts into ISO string
function combineDateTime(date: string, time: string): string {
  return new Date(`${date}T${time}:00`).toISOString()
}

export function EventsTab({ barId }: EventsTabProps) {
  const [events, setEvents] = useState<EventResDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [editingEvent, setEditingEvent] = useState<EventResDto | null>(null)
  const [isUpdating, setIsUpdating] = useState(false)
  const [scanningEvent, setScanningEvent] = useState<EventResDto | null>(null)

  // Form State
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [url, setUrl] = useState("")
  const [capacity, setCapacity] = useState("100")
  const [startDate, setStartDate] = useState("")
  const [startTime, setStartTime] = useState("20:00")
  const [finishDate, setFinishDate] = useState("")
  const [finishTime, setFinishTime] = useState("23:00")

  const resetForm = () => {
    setTitle("")
    setDescription("")
    setUrl("")
    setCapacity("100")
    setStartDate("")
    setStartTime("20:00")
    setFinishDate("")
    setFinishTime("23:00")
    setImageFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  const closeForm = () => {
    setShowCreateForm(false)
    setEditingEvent(null)
    resetForm()
  }

  const openEditForm = (event: EventResDto) => {
    const start = splitDatetime(event.startDate)
    const finish = splitDatetime(event.finishDate)
    setTitle(event.title)
    setDescription(event.description ?? "")
    setUrl(event.url ?? "")
    setCapacity(String(event.capacity))
    setStartDate(start.date)
    setStartTime(start.time)
    setFinishDate(finish.date)
    setFinishTime(finish.time)
    setEditingEvent(event)
    setShowCreateForm(false)
  }

  const openCreateForm = () => {
    resetForm()
    setEditingEvent(null)
    setShowCreateForm(true)
  }

  const fetchEvents = async () => {
    setIsLoading(true)
    try {
      const data = await apiService.events.eventControllerFindManyV1({
        isNearToMe: false,
        isSoon: false,
        limit: 100,
      })
      const resData = data as unknown as { data: EventResDto[] }
      const allEvents = resData.data || []
      setEvents(
        allEvents.filter(e => {
          const anyEvent = e as Record<string, unknown>
          return (
            e.bar?.id === barId ||
            anyEvent.barId === barId ||
            (!e.bar && !anyEvent.barId)
          )
        })
      )
    } catch (error) {
      console.error("Failed to fetch events", error)
      toast.error("Impossible de charger les événements")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchEvents()
  }, [barId])

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title || !startDate || !finishDate || !capacity) {
      toast.error("Veuillez remplir les champs obligatoires")
      return
    }
    setIsCreating(true)
    try {
      const payload: CreateEventReqDto = {
        barId,
        title,
        description: description || undefined,
        url: url || undefined,
        capacity: parseInt(capacity, 10),
        startDate: combineDateTime(startDate, startTime),
        finishDate: combineDateTime(finishDate, finishTime),
      }
      const newEvent = await apiService.events.eventControllerCreateV1({
        requestBody: payload,
      })

      if (imageFile && newEvent) {
        try {
          await apiService.attachments.attachmentControllerCreate({
            formData: {
              file: imageFile,
              objectId: newEvent.id,
              objectTypeName: "event",
              isFavorite: true, // Making it favorite by default for the cover image
            },
          })
        } catch (imgError) {
          console.error("Failed to upload image", imgError)
          toast.error(
            "L'événement a été créé, mais l'image n'a pas pu être envoyée."
          )
        }
      }

      toast.success("Événement créé avec succès")
      closeForm()
      fetchEvents()
    } catch (error) {
      console.error("Create event failed", error)
      toast.error("Erreur lors de la création de l'événement")
    } finally {
      setIsCreating(false)
    }
  }

  const handleUpdateEvent = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingEvent || !title || !startDate || !finishDate || !capacity) {
      toast.error("Veuillez remplir les champs obligatoires")
      return
    }
    setIsUpdating(true)
    try {
      const payload: UpdateEventReqDto = {
        title,
        description: description || undefined,
        url: url || undefined,
        capacity: parseInt(capacity, 10),
        startDate: combineDateTime(startDate, startTime),
        finishDate: combineDateTime(finishDate, finishTime),
      }
      const updated = await apiService.events.eventControllerUpdateV1({
        id: editingEvent.id,
        requestBody: payload,
      })

      if (imageFile) {
        try {
          await apiService.attachments.attachmentControllerCreate({
            formData: {
              file: imageFile,
              objectId: editingEvent.id,
              objectTypeName: "event",
              isFavorite: true,
            },
          })
        } catch (imgError) {
          console.error("Failed to upload image", imgError)
          toast.error(
            "L'événement a été modifié, mais l'image n'a pas pu être envoyée."
          )
        }
      }

      toast.success("Événement modifié avec succès")
      setEvents(prev => prev.map(ev => (ev.id === updated.id ? updated : ev)))
      fetchEvents() // refresh completely to get updated image/data correctly
      closeForm()
    } catch (error) {
      console.error("Update event failed", error)
      toast.error("Erreur lors de la modification de l'événement")
    } finally {
      setIsUpdating(false)
    }
  }

  const handleDelete = async (eventId: string) => {
    if (!confirm("Voulez-vous vraiment supprimer cet événement ?")) return
    try {
      await apiService.events.eventControllerDeleteV1({ id: eventId })
      toast.success("Événement supprimé")
      setEvents(events.filter(e => e.id !== eventId))
    } catch (error) {
      console.error("Delete failed", error)
      toast.error("Impossible de supprimer l'événement")
    }
  }

  const isFormOpen = showCreateForm || editingEvent !== null
  const isEditMode = editingEvent !== null

  return (
    <Card className="border-none shadow-none bg-transparent">
      <CardHeader className="px-0 pt-0">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl font-bold">Événements</CardTitle>
            <CardDescription>
              Gérez les événements (soirées, concerts, etc.)
            </CardDescription>
          </div>
          <Button
            onClick={isFormOpen ? closeForm : openCreateForm}
            variant={isFormOpen ? "outline" : "default"}
          >
            {isFormOpen ? (
              <>
                <X className="mr-2 h-4 w-4" /> Annuler
              </>
            ) : (
              <>
                <Plus className="mr-2 h-4 w-4" /> Créer un événement
              </>
            )}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="px-0">
        {/* Create / Edit Form */}
        <AnimatePresence>
          {isFormOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0, overflow: "hidden" }}
              animate={{ height: "auto", opacity: 1, overflow: "visible" }}
              exit={{ height: 0, opacity: 0, overflow: "hidden" }}
              className="mb-8"
            >
              <Card>
                <form
                  onSubmit={isEditMode ? handleUpdateEvent : handleCreateEvent}
                >
                  <CardHeader>
                    <CardTitle className="text-lg">
                      {isEditMode ? "Modifier l'événement" : "Nouvel Événement"}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Title */}
                      <div className="space-y-2">
                        <Label htmlFor="title">Titre *</Label>
                        <Input
                          id="title"
                          placeholder="Soirée Karaoke"
                          value={title}
                          onChange={e => setTitle(e.target.value)}
                          required
                        />
                      </div>

                      {/* Capacity */}
                      <div className="space-y-2">
                        <Label htmlFor="capacity">Capacité *</Label>
                        <Input
                          id="capacity"
                          type="number"
                          placeholder="100"
                          value={capacity}
                          onChange={e => setCapacity(e.target.value)}
                          required
                        />
                      </div>

                      {/* Start */}
                      <div className="space-y-2">
                        <Label htmlFor="startDate">Date de début *</Label>
                        <Input
                          id="startDate"
                          type="date"
                          value={startDate}
                          onChange={e => setStartDate(e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="startTime">Heure de début *</Label>
                        <Input
                          id="startTime"
                          type="time"
                          value={startTime}
                          onChange={e => setStartTime(e.target.value)}
                          required
                        />
                      </div>

                      {/* Finish */}
                      <div className="space-y-2">
                        <Label htmlFor="finishDate">Date de fin *</Label>
                        <Input
                          id="finishDate"
                          type="date"
                          value={finishDate}
                          onChange={e => setFinishDate(e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="finishTime">Heure de fin *</Label>
                        <Input
                          id="finishTime"
                          type="time"
                          value={finishTime}
                          onChange={e => setFinishTime(e.target.value)}
                          required
                        />
                      </div>

                      {/* URL */}
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="url">
                          Lien externe (Optionnel, ex: Billetterie)
                        </Label>
                        <Input
                          id="url"
                          type="url"
                          placeholder="https://facebook.com/events/..."
                          value={url}
                          onChange={e => setUrl(e.target.value)}
                        />
                      </div>

                      {/* Description */}
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="description">
                          Description (Optionnelle)
                        </Label>
                        <Textarea
                          id="description"
                          placeholder="Venez nombreux..."
                          value={description}
                          onChange={e => setDescription(e.target.value)}
                          rows={3}
                        />
                      </div>

                      {/* Image */}
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="image">
                          Image de l'événement (Optionnelle)
                        </Label>
                        <div className="flex items-center gap-4">
                          <Input
                            id="image"
                            type="file"
                            accept="image/*"
                            ref={fileInputRef}
                            onChange={e => {
                              const file = e.target.files?.[0]
                              if (file) setImageFile(file)
                            }}
                            className="file:text-foreground file:bg-secondary file:border-0 hover:file:bg-secondary/80 file:rounded-md file:px-2 cursor-pointer"
                          />
                          {imageFile && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="shrink-0"
                              onClick={() => {
                                setImageFile(null)
                                if (fileInputRef.current)
                                  fileInputRef.current.value = ""
                              }}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                        {editingEvent && !imageFile && (
                          <p className="text-xs text-muted-foreground">
                            Laissez vide pour conserver l'image actuelle.
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex justify-end pt-4">
                      <Button
                        type="submit"
                        disabled={isEditMode ? isUpdating : isCreating}
                      >
                        {isEditMode ? (
                          isUpdating ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Modification...
                            </>
                          ) : (
                            "Enregistrer"
                          )
                        ) : isCreating ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />{" "}
                            Création...
                          </>
                        ) : (
                          "Confirmer"
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </form>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* List of events */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center p-12 gap-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Chargement...</p>
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed rounded-lg">
            <div className="mx-auto h-12 w-12 text-muted-foreground/50 mb-3 flex items-center justify-center">
              <CalendarDays className="h-10 w-10" />
            </div>
            <p className="text-sm text-muted-foreground">
              Aucun événement à venir
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AnimatePresence mode="popLayout">
              {events
                .sort(
                  (a, b) =>
                    new Date(a.startDate).getTime() -
                    new Date(b.startDate).getTime()
                )
                .map(event => {
                  const isCurrentlyEditing = editingEvent?.id === event.id

                  return (
                    <motion.div
                      key={event.id}
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                    >
                      <Card
                        className={`h-full flex flex-col ${event.isFinished ? "opacity-60" : ""} ${isCurrentlyEditing ? "ring-2 ring-primary" : ""}`}
                      >
                        <CardHeader className="pb-3 flex flex-row items-start justify-between space-y-0">
                          <div className="flex-1 min-w-0">
                            {/* Title + status badges */}
                            <div className="flex items-center gap-2 flex-wrap mb-1">
                              <CardTitle className="text-lg leading-tight">
                                {event.title}
                              </CardTitle>
                              {event.isFull && (
                                <Badge
                                  variant="destructive"
                                  className="text-xs shrink-0"
                                >
                                  Complet
                                </Badge>
                              )}
                              {event.isStarted && !event.isFinished && (
                                <Badge
                                  variant="default"
                                  className="text-xs shrink-0 bg-green-600 hover:bg-green-700"
                                >
                                  <PlayCircle className="h-3 w-3 mr-1" />
                                  En cours
                                </Badge>
                              )}
                              {event.isFinished && (
                                <Badge
                                  variant="secondary"
                                  className="text-xs shrink-0"
                                >
                                  <CheckCircle2 className="h-3 w-3 mr-1" />
                                  Terminé
                                </Badge>
                              )}
                            </div>

                            {/* Dates */}
                            <CardDescription className="flex flex-col gap-0.5 text-xs">
                              <span className="flex items-center gap-1 font-medium text-primary/80">
                                <CalendarDays className="h-3.5 w-3.5 shrink-0" />
                                Début :{" "}
                                {format(
                                  new Date(event.startDate),
                                  "EEE d MMM yyyy 'à' HH:mm",
                                  { locale: fr }
                                )}
                              </span>
                              <span className="flex items-center gap-1 text-muted-foreground">
                                <Clock className="h-3.5 w-3.5 shrink-0" />
                                Fin :{" "}
                                {format(
                                  new Date(event.finishDate),
                                  "EEE d MMM yyyy 'à' HH:mm",
                                  { locale: fr }
                                )}
                              </span>
                            </CardDescription>
                          </div>

                          {/* Action buttons */}
                          <div className="flex items-center gap-1 shrink-0 -mt-1 -mr-1">
                            <Button
                              variant="default"
                              size="sm"
                              className="h-8 gap-1.5 px-3 text-xs font-semibold"
                              onClick={() => setScanningEvent(event)}
                            >
                              <ScanLine className="h-3.5 w-3.5" />
                              Scanner
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-secondary"
                              onClick={() =>
                                isCurrentlyEditing
                                  ? closeForm()
                                  : openEditForm(event)
                              }
                              title={
                                isCurrentlyEditing
                                  ? "Annuler l'édition"
                                  : "Modifier l'événement"
                              }
                            >
                              {isCurrentlyEditing ? (
                                <X className="h-4 w-4" />
                              ) : (
                                <Pencil className="h-4 w-4" />
                              )}
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive hover:bg-destructive/10"
                              onClick={() => handleDelete(event.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </CardHeader>

                        <CardContent className="flex-1 pb-4">
                          {event.description && (
                            <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
                              {event.description}
                            </p>
                          )}

                          <div className="flex flex-wrap gap-3 mt-auto pt-2">
                            <div className="flex items-center text-xs text-muted-foreground bg-secondary/50 px-2 py-1 rounded-md">
                              <Users className="h-3.5 w-3.5 mr-1" />
                              {event.currentCapacity} / {event.capacity}{" "}
                              participants
                            </div>

                            {event.url && (
                              <a
                                href={event.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center text-xs text-blue-500 hover:text-blue-600 bg-blue-500/10 px-2 py-1 rounded-md"
                              >
                                <LinkIcon className="h-3.5 w-3.5 mr-1" />
                                Lien web
                              </a>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  )
                })}
            </AnimatePresence>
          </div>
        )}
      </CardContent>

      <QrScannerSheet
        open={scanningEvent !== null}
        onOpenChange={v => {
          if (!v) setScanningEvent(null)
        }}
        eventTitle={scanningEvent?.title ?? ""}
      />
    </Card>
  )
}
