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
} from "lucide-react"
import { apiService } from "@/services/api"
import type { EventResDto } from "@/api/models/EventResDto"
import type { CreateEventReqDto } from "@/api/models/CreateEventReqDto"
import type { UpdateEventReqDto } from "@/api/models/UpdateEventReqDto"
import { toast } from "sonner"
import { format } from "date-fns"
import { fr } from "date-fns/locale"
import { motion, AnimatePresence } from "framer-motion"

interface EventsTabProps {
  barId: string
}

export function EventsTab({ barId }: EventsTabProps) {
  const [events, setEvents] = useState<EventResDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [editingEvent, setEditingEvent] = useState<EventResDto | null>(null)
  const [isUpdating, setIsUpdating] = useState(false)

  // Form State
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [url, setUrl] = useState("")
  const [capacity, setCapacity] = useState("100")
  const [date, setDate] = useState("")
  const [time, setTime] = useState("20:00")

  const resetForm = () => {
    setTitle("")
    setDescription("")
    setUrl("")
    setCapacity("100")
    setDate("")
    setTime("20:00")
  }

  const closeForm = () => {
    setShowCreateForm(false)
    setEditingEvent(null)
    resetForm()
  }

  const openEditForm = (event: EventResDto) => {
    const eventDate = new Date(event.date)
    setTitle(event.title)
    setDescription(event.description ?? "")
    setUrl(event.url ?? "")
    setCapacity(String(event.capacity))
    setDate(format(eventDate, "yyyy-MM-dd"))
    setTime(format(eventDate, "HH:mm"))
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

    if (!title || !date || !capacity) {
      toast.error("Veuillez remplir les champs obligatoires")
      return
    }

    setIsCreating(true)
    try {
      const datetime = new Date(`${date}T${time}:00`)

      const payload: CreateEventReqDto = {
        barId,
        title,
        description: description || undefined,
        url: url || undefined,
        capacity: parseInt(capacity, 10),
        date: datetime.toISOString(),
      }

      await apiService.events.eventControllerCreateV1({
        requestBody: payload,
      })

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

    if (!editingEvent || !title || !date || !capacity) {
      toast.error("Veuillez remplir les champs obligatoires")
      return
    }

    setIsUpdating(true)
    try {
      const datetime = new Date(`${date}T${time}:00`)

      const payload: UpdateEventReqDto = {
        title,
        description: description || undefined,
        url: url || undefined,
        capacity: parseInt(capacity, 10),
        date: datetime.toISOString(),
      }

      const updated = await apiService.events.eventControllerUpdateV1({
        id: editingEvent.id,
        requestBody: payload,
      })

      toast.success("Événement modifié avec succès")
      setEvents(prev => prev.map(ev => (ev.id === updated.id ? updated : ev)))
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

                      <div className="space-y-2">
                        <Label htmlFor="date">Date *</Label>
                        <Input
                          id="date"
                          type="date"
                          value={date}
                          onChange={e => setDate(e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="time">Heure *</Label>
                        <Input
                          id="time"
                          type="time"
                          value={time}
                          onChange={e => setTime(e.target.value)}
                          required
                        />
                      </div>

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
                    new Date(a.date).getTime() - new Date(b.date).getTime()
                )
                .map(event => {
                  const eventDate = new Date(event.date)
                  const isPast = eventDate < new Date()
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
                        className={`h-full flex flex-col ${isPast ? "opacity-60" : ""} ${isCurrentlyEditing ? "ring-2 ring-primary" : ""}`}
                      >
                        <CardHeader className="pb-3 flex flex-row items-start justify-between space-y-0">
                          <div>
                            <CardTitle className="text-lg mb-1 leading-tight">
                              {event.title}
                            </CardTitle>
                            <CardDescription className="flex items-center gap-1 font-medium text-primary/80">
                              <CalendarDays className="h-3.5 w-3.5" />
                              {format(eventDate, "EEEE d MMMM yyyy 'à' HH:mm", {
                                locale: fr,
                              })}
                            </CardDescription>
                          </div>
                          <div className="flex items-center gap-1 shrink-0 -mt-1 -mr-1">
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
                              Capacité: {event.currentCapacity || 0} /{" "}
                              {event.capacity || "N/A"}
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
    </Card>
  )
}
