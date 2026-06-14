/* eslint-disable @typescript-eslint/no-explicit-any */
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
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Loader2,
  Trash2,
  Plus,
  X,
  Pencil,
  Beer,
  ScanLine,
  Upload,
} from "lucide-react"
import { apiService } from "@/services/api"
import type { BarMenuItemResDto } from "@/api/models/BarMenuItemResDto"
import type { MenuItemResDto } from "@/api/models/MenuItemResDto"
import type { PriceItemDto } from "@/api/models/PriceItemDto"
import { PriceUnit } from "@/api/models/PriceUnit"
import { toast } from "sonner"
import { motion, AnimatePresence } from "framer-motion"
import { useRef } from "react"

type MenuTabProps = Readonly<{
  barId: string
}>

export function MenuTab({ barId }: MenuTabProps) {
  const [barItems, setBarItems] = useState<BarMenuItemResDto[]>([])
  const [globalMenuItems, setGlobalMenuItems] = useState<MenuItemResDto[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const [showForm, setShowForm] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [editingItem, setEditingItem] = useState<BarMenuItemResDto | null>(null)

  // Form State
  const [selectedGlobalMenuItemId, setSelectedGlobalMenuItemId] = useState("")
  const [description, setDescription] = useState("")
  const [isAvailable, setIsAvailable] = useState(true)
  const [prices, setPrices] = useState<PriceItemDto[]>([
    { price: 0, quantity: 0, unit: PriceUnit.CL },
  ])

  // OCR State
  const [ocrOpen, setOcrOpen] = useState(false)
  const [ocrFile, setOcrFile] = useState<File | null>(null)
  const [ocrScanning, setOcrScanning] = useState(false)
  const [ocrPollCount, setOcrPollCount] = useState(0)
  const [ocrResult, setOcrResult] = useState<any>(null)
  const [ocrError, setOcrError] = useState<string | null>(null)
  const ocrFileRef = useRef<HTMLInputElement>(null)

  const OCR_KEY = `ocr_menu_${barId}`

  const units: PriceUnit[] = [PriceUnit.L, PriceUnit.CL, PriceUnit.PIECE]

  // Fetch Data
  const fetchData = async () => {
    setIsLoading(true)
    try {
      const [barMenuData, globalMenuData] = await Promise.all([
        apiService.barMenuItems.barMenuItemControllerFindByBarV1({
          barId,
          limit: 500,
        }),
        apiService.menuItems.menuItemControllerFindAllV1({ limit: 500 }),
      ])
      // @ts-expect-error Types issue with PaginatedDto generic parsing
      setBarItems(barMenuData.data || [])
      // @ts-expect-error Types issue with PaginatedDto generic parsing
      setGlobalMenuItems(globalMenuData.data || [])
    } catch (error) {
      console.error("Failed to fetch menu items", error)
      toast.error("Impossible de charger la carte")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [barId])

  // Restore OCR state from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(OCR_KEY)
    if (!stored) return
    try {
      const data = JSON.parse(stored)
      if (data.completed && data.result) {
        setOcrResult(data.result)
        setOcrOpen(true)
      } else if (data.taskId) {
        setOcrOpen(true)
        setOcrScanning(true)
        pollOcrStatus(data.taskId)
      }
    } catch {
      localStorage.removeItem(OCR_KEY)
    }
  }, [])

  const resetForm = () => {
    setSelectedGlobalMenuItemId("")
    setDescription("")
    setIsAvailable(true)
    setPrices([{ price: 0, quantity: 0, unit: PriceUnit.CL }])
    setEditingItem(null)
  }

  const closeForm = () => {
    setShowForm(false)
    resetForm()
  }

  const openAddForm = () => {
    resetForm()
    setShowForm(true)
  }

  const openEditForm = (item: BarMenuItemResDto) => {
    setEditingItem(item)
    setSelectedGlobalMenuItemId(item.menuItem?.id || "")
    setDescription(item.description || "")
    setIsAvailable(item.isAvailable ?? true)
    setPrices(
      item.prices && item.prices.length > 0
        ? item.prices.map(p => ({
            id: p.id,
            price: p.price,
            quantity: p.quantity,
            unit: p.unit ?? PriceUnit.CL,
          }))
        : [{ price: 0, quantity: 0, unit: PriceUnit.CL }]
    )
    setShowForm(true)
  }

  const handleAddPrice = () => {
    setPrices([...prices, { price: 0, quantity: 0, unit: PriceUnit.CL }])
  }

  const handleRemovePrice = (index: number) => {
    const newPrices = [...prices]
    newPrices.splice(index, 1)
    setPrices(newPrices)
  }

  const handlePriceChange = (
    index: number,
    field: keyof PriceItemDto,
    value: number | string
  ) => {
    const newPrices = [...prices]
    // @ts-expect-error safe assignment
    newPrices[index][field] = value
    setPrices(newPrices)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedGlobalMenuItemId) {
      toast.error("Veuillez sélectionner une boisson du catalogue.")
      return
    }

    // Validation
    for (const p of prices) {
      if (p.price <= 0 || p.quantity <= 0) {
        toast.error(
          "Veuillez entrer une quantité et un prix valides supérieurs à 0."
        )
        return
      }
    }

    setIsSubmitting(true)
    try {
      if (editingItem) {
        // Edit Mode
        // Update bar menu item basic info and prices seamlessly
        await apiService.barMenuItems.barMenuItemControllerUpdateV1({
          id: editingItem.id,
          requestBody: {
            description: description || undefined,
            isAvailable,
            prices: prices,
          },
        })

        toast.success("Élément mis à jour")
      } else {
        // Create Mode
        await apiService.barMenuItems.barMenuItemControllerCreateV1({
          requestBody: {
            barId,
            menuItemId: selectedGlobalMenuItemId,
            isAvailable,
            sort: 0,
            description: description || undefined,
            prices: prices,
          },
        })
        toast.success("Élément ajouté à la carte")
      }
      closeForm()
      fetchData()
    } catch (error) {
      console.error("Save failed", error)
      toast.error("Erreur lors de l'enregistrement.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (itemId: string) => {
    if (!confirm("Voulez-vous vraiment retirer cet élément de la carte ?"))
      return
    try {
      await apiService.barMenuItems.barMenuItemControllerDeleteV1({
        id: itemId,
      })
      toast.success("Élément retiré de la carte")
      setBarItems(barItems.filter(i => i.id !== itemId))
    } catch (error) {
      console.error("Delete failed", error)
      toast.error("Impossible de supprimer")
    }
  }

  const isEditMode = editingItem !== null

  // OCR Handlers
  const handleOcrUpload = async () => {
    if (!ocrFile) return
    setOcrScanning(true)
    setOcrError(null)
    setOcrResult(null)
    setOcrPollCount(0)
    try {
      const res =
        await apiService.barMenuItems.barMenuItemControllerUploadMenuV1({
          formData: { file: ocrFile },
        })
      const taskId = (res as any)?.taskId
      if (!taskId) {
        setOcrError("Impossible de démarrer l'analyse. Aucun ID de tâche reçu.")
        setOcrScanning(false)
        return
      }
      localStorage.setItem(OCR_KEY, JSON.stringify({ taskId }))
      pollOcrStatus(taskId)
    } catch (err) {
      console.error("OCR upload failed", err)
      setOcrError("Échec de l'envoi de l'image. Veuillez réessayer.")
      setOcrScanning(false)
    }
  }

  const pollOcrStatus = (taskId: string) => {
    const maxAttempts = 20
    let attempts = 0
    const interval = setInterval(async () => {
      attempts++
      setOcrPollCount(attempts)
      try {
        const status =
          await apiService.barMenuItems.barMenuItemControllerGetUploadStatusV1({
            taskId,
          })
        if (status.state === "completed") {
          clearInterval(interval)
          setOcrResult(status.result)
          setOcrScanning(false)
          localStorage.setItem(
            OCR_KEY,
            JSON.stringify({ taskId, completed: true, result: status.result })
          )
          toast.success("Menu analysé avec succès !")
        } else if (status.state === "failed") {
          clearInterval(interval)
          localStorage.removeItem(OCR_KEY)
          setOcrError(status.reason || "L'analyse a échoué.")
          setOcrScanning(false)
        } else if (status.state === "not_found") {
          clearInterval(interval)
          localStorage.removeItem(OCR_KEY)
          setOcrError("Tâche introuvable.")
          setOcrScanning(false)
        } else if (attempts >= maxAttempts) {
          clearInterval(interval)
          localStorage.removeItem(OCR_KEY)
          setOcrError(
            "L'analyse prend trop de temps. Vous recevrez un email dès qu'elle sera terminée."
          )
          setOcrScanning(false)
        }
      } catch {
        if (attempts >= maxAttempts) {
          clearInterval(interval)
          setOcrScanning(false)
        }
      }
    }, 3000)
  }

  const handleOcrImportAll = async () => {
    if (!ocrResult?.categories) return
    let imported = 0
    for (const cat of ocrResult.categories) {
      for (const item of cat.items || []) {
        try {
          const existingMenuItemId = item.id || undefined
          if (!existingMenuItemId) {
            // Skip items without a matched global menu item for now
            // Could show a UI to create new menu items, but that's complex
            continue
          }
          const prices = (item.prix || []).map((p: any) => ({
            price:
              parseFloat(String(p.price).replace("€", "").replace(",", ".")) ||
              0,
            quantity: p.quantity || 0,
            unit: (p.unit || "CL") as PriceUnit,
          }))
          await apiService.barMenuItems.barMenuItemControllerCreateV1({
            requestBody: {
              barId,
              menuItemId: existingMenuItemId,
              sort: 0,
              description: item.description || undefined,
              isAvailable: true,
              prices,
            },
          })
          imported++
        } catch (err) {
          console.error("Failed to import item", item.nom, err)
        }
      }
    }
    if (imported > 0) {
      toast.success(`${imported} produit(s) importé(s) avec succès`)
      await fetchData()
    } else {
      toast.error(
        "Aucun produit importé. Vérifiez que les produits existent dans le catalogue."
      )
    }
    setOcrOpen(false)
    setOcrResult(null)
    setOcrFile(null)
    localStorage.removeItem(OCR_KEY)
    if (ocrFileRef.current) ocrFileRef.current.value = ""
    localStorage.removeItem(OCR_KEY)
  }

  const handleOcrDismiss = () => {
    setOcrOpen(false)
    setOcrResult(null)
    setOcrFile(null)
    setOcrError(null)
    setOcrScanning(false)
    if (ocrFileRef.current) ocrFileRef.current.value = ""
  }

  const renderBarItemsContent = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center p-12 gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Chargement...</p>
        </div>
      )
    }

    if (barItems.length === 0) {
      return (
        <div className="text-center py-12 border-2 border-dashed rounded-lg">
          <div className="mx-auto h-12 w-12 text-muted-foreground/50 mb-3 flex items-center justify-center">
            <Beer className="h-10 w-10" />
          </div>
          <p className="text-sm text-muted-foreground">
            Aucun produit sur votre carte
          </p>
        </div>
      )
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence mode="popLayout">
          {barItems.map(item => {
            const isCurrentlyEditing = editingItem?.id === item.id

            return (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
              >
                <Card
                  className={`h-full flex flex-col ${item.isAvailable === false ? "opacity-60" : ""} ${isCurrentlyEditing ? "ring-2 ring-primary" : ""}`}
                >
                  <CardHeader className="p-4 pb-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-base leading-tight">
                          {item.menuItem?.name || "Inconnu"}
                        </CardTitle>
                        <span className="text-xs text-muted-foreground">
                          {item.menuItem?.category?.name}
                        </span>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:bg-secondary"
                          onClick={() =>
                            isCurrentlyEditing
                              ? closeForm()
                              : openEditForm(item)
                          }
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive hover:bg-destructive/10"
                          onClick={() => handleDelete(item.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 pt-2 mt-auto">
                    <div className="flex flex-wrap gap-1.5">
                      {item.prices?.map(price => (
                        <Badge
                          key={price.id}
                          variant="secondary"
                          className="font-mono text-xs"
                        >
                          {price.price}€ / {price.quantity}
                          {price.unit?.toLowerCase() || ""}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    )
  }

  return (
    <Card className="border-none shadow-none bg-transparent">
      <CardHeader className="px-0 pt-0">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl font-bold">La Carte</CardTitle>
            <CardDescription>
              Gérez les boissons et plats proposés par votre bar
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={ocrOpen ? "outline" : "secondary"}
              size="sm"
              onClick={() => {
                if (ocrOpen) handleOcrDismiss()
                else setOcrOpen(true)
              }}
            >
              <ScanLine className="mr-2 h-4 w-4" />
              Scanner
            </Button>
            <Button
              onClick={showForm ? closeForm : openAddForm}
              variant={showForm ? "outline" : "default"}
            >
              {showForm ? (
                <>
                  <X className="mr-2 h-4 w-4" /> Annuler
                </>
              ) : (
                <>
                  <Plus className="mr-2 h-4 w-4" /> Ajouter un élément
                </>
              )}
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="px-0">
        {/* OCR Panel */}
        <AnimatePresence>
          {ocrOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0, overflow: "hidden" }}
              animate={{ height: "auto", opacity: 1, overflow: "visible" }}
              exit={{ height: 0, opacity: 0, overflow: "hidden" }}
              className="mb-8"
            >
              <Card>
                <CardContent className="p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-lg">Scanner un menu</h3>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={handleOcrDismiss}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>

                  {!ocrResult && (
                    <>
                      <div className="flex items-center gap-4">
                        <Input
                          type="file"
                          accept="image/*"
                          ref={ocrFileRef}
                          onChange={e => {
                            const file = e.target.files?.[0]
                            if (file) setOcrFile(file)
                          }}
                          className="file:text-foreground file:bg-secondary file:border-0 hover:file:bg-secondary/80 file:rounded-md file:px-2 cursor-pointer"
                        />
                      </div>

                      <Button
                        onClick={handleOcrUpload}
                        disabled={!ocrFile || ocrScanning}
                        className="w-full"
                      >
                        {ocrScanning ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Analyse en cours... ({ocrPollCount}s)
                          </>
                        ) : (
                          <>
                            <Upload className="mr-2 h-4 w-4" />
                            Scanner l'image
                          </>
                        )}
                      </Button>

                      {ocrScanning && (
                        <div className="bg-muted/50 rounded-lg p-3 text-sm text-muted-foreground">
                          <Loader2 className="mr-2 h-3 w-3 animate-spin inline" />
                          Analyse IA en cours... Cela peut prendre jusqu'à 60
                          secondes.
                        </div>
                      )}

                      {ocrError && (
                        <div className="bg-destructive/10 text-destructive rounded-lg p-3 text-sm">
                          {ocrError}
                        </div>
                      )}
                    </>
                  )}

                  {ocrResult && (
                    <div className="space-y-3">
                      <div className="text-sm text-green-600 font-medium">
                        ✅ Menu analysé — {ocrResult.categories?.length || 0}{" "}
                        catégories,{" "}
                        {ocrResult.categories?.reduce(
                          (acc: number, c: any) => acc + (c.items?.length || 0),
                          0
                        ) || 0}{" "}
                        articles
                      </div>

                      <div className="max-h-64 overflow-y-auto border rounded-lg divide-y">
                        {ocrResult.categories?.map((cat: any, ci: number) => (
                          <div key={ci} className="p-3">
                            <div className="font-semibold text-sm mb-2">
                              {cat.icon} {cat.nom}
                              {cat.category_mere && (
                                <Badge
                                  variant="secondary"
                                  className="ml-2 text-xs"
                                >
                                  {cat.category_mere}
                                </Badge>
                              )}
                            </div>
                            {cat.items?.map((item: any, ii: number) => (
                              <div
                                key={ii}
                                className="flex items-center justify-between text-sm py-1 pl-4"
                              >
                                <div>
                                  <span className="font-medium">
                                    {item.nom}
                                  </span>
                                  {item.description && (
                                    <span className="text-muted-foreground ml-1">
                                      — {item.description}
                                    </span>
                                  )}
                                </div>
                                <div className="flex gap-2">
                                  {item.prix?.map((p: any, pi: number) => (
                                    <Badge
                                      key={pi}
                                      variant="outline"
                                      className="text-xs"
                                    >
                                      {p.quantity}
                                      {p.unit}: {p.price}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        ))}
                      </div>

                      <div className="flex gap-2">
                        <Button onClick={handleOcrImportAll} className="flex-1">
                          Importer tout
                        </Button>
                        <Button variant="outline" onClick={handleOcrDismiss}>
                          Annuler
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Form Modal / Inline area */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ height: 0, opacity: 0, overflow: "hidden" }}
              animate={{ height: "auto", opacity: 1, overflow: "visible" }}
              exit={{ height: 0, opacity: 0, overflow: "hidden" }}
              className="mb-8"
            >
              <Card>
                <form onSubmit={handleSubmit}>
                  <CardHeader>
                    <CardTitle className="text-lg">
                      {isEditMode
                        ? "Modifier un élément"
                        : "Ajouter à la carte"}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>Produit du catalogue *</Label>
                      <Select
                        disabled={isEditMode}
                        value={selectedGlobalMenuItemId}
                        onValueChange={setSelectedGlobalMenuItemId}
                        required
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner une boisson..." />
                        </SelectTrigger>
                        <SelectContent>
                          {globalMenuItems.map(mi => (
                            <SelectItem key={mi.id} value={mi.id}>
                              {mi.name} ({mi.category?.name})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {isEditMode && (
                        <p className="text-xs text-muted-foreground">
                          Le produit du catalogue ne peut pas être changé.
                          Supprimez et recréez l'élément si besoin.
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label>Description locale (Optionnelle)</Label>
                      <Textarea
                        value={description}
                        onChange={e => setDescription(e.target.value)}
                        placeholder="Une petite description alléchante..."
                        rows={2}
                      />
                    </div>

                    <div className="space-y-3">
                      <Label>Prix & Quantités</Label>
                      {prices.map((p, index) => (
                        <div
                          key={
                            p.id ?? `price-${p.unit}-${p.quantity}-${p.price}`
                          }
                          className="flex flex-col sm:flex-row gap-2 items-center bg-secondary/20 p-3 rounded-lg border"
                        >
                          <Input
                            type="number"
                            min="0"
                            step="1"
                            placeholder="Qte (ex: 50)"
                            value={p.quantity || ""}
                            onChange={e =>
                              handlePriceChange(
                                index,
                                "quantity",
                                Number(e.target.value)
                              )
                            }
                            className="w-full sm:w-24"
                            required
                          />
                          <Select
                            value={p.unit}
                            onValueChange={(val: PriceUnit) =>
                              handlePriceChange(index, "unit", val)
                            }
                          >
                            <SelectTrigger className="w-full sm:w-32">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {units.map(u => (
                                <SelectItem key={u} value={u}>
                                  {u}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <div className="flex items-center gap-2 w-full sm:w-auto flex-1">
                            <Input
                              type="number"
                              min="0"
                              step="0.5"
                              placeholder="Prix (€)"
                              value={p.price || ""}
                              onChange={e =>
                                handlePriceChange(
                                  index,
                                  "price",
                                  Number(e.target.value)
                                )
                              }
                              required
                            />
                            {!isEditMode && prices.length > 1 && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="text-destructive shrink-0"
                                onClick={() => handleRemovePrice(index)}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            )}
                            {isEditMode && prices.length > 1 && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="text-destructive shrink-0"
                                onClick={() => handleRemovePrice(index)}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                      {!isEditMode && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handleAddPrice}
                        >
                          + Ajouter un autre prix
                        </Button>
                      )}
                      {isEditMode && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handleAddPrice}
                        >
                          + Ajouter un prix (Si supporté par l'API)
                        </Button>
                      )}
                    </div>

                    <div className="flex justify-end pt-4">
                      <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />{" "}
                            Enregistrement...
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

        {/* List of menu items */}
        {renderBarItemsContent()}
      </CardContent>
    </Card>
  )
}
