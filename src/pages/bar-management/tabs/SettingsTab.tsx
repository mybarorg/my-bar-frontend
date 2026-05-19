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
import { Loader2 } from "lucide-react"
import { apiService } from "@/services/api"
import { BarResDto } from "@/api/models/BarResDto"
import { toast } from "sonner"

type SettingsTabProps = Readonly<{
  bar: BarResDto
  onBarUpdated: (updatedBar: BarResDto) => void
}>

export function SettingsTab({ bar, onBarUpdated }: SettingsTabProps) {
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    phone: "",
    email: "",
    website: "",
  })
  const [isSaving, setIsSaving] = useState(false)
  const [errors, setErrors] = useState<Partial<typeof formData>>({})

  useEffect(() => {
    if (bar) {
      setFormData({
        name: bar.name || "",
        address: bar.address || "",
        phone: bar.phone || "",
        email: bar.email || "",
        website: bar.website || "",
      })
    }
  }, [bar])

  const validate = () => {
    const newErrors: Partial<typeof formData> = {}
    if (!formData.name.trim()) newErrors.name = "Le nom du bar est requis"
    if (!formData.address.trim()) newErrors.address = "L'adresse est requise"
    if (!formData.phone.trim()) newErrors.phone = "Le téléphone est requis"
    if (!formData.email.trim()) newErrors.email = "L'email est requis"
    if (!formData.website.trim()) newErrors.website = "Le site web est requis"
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleUpdate = async () => {
    if (!validate()) return
    setIsSaving(true)
    try {
      const updatedBar = await apiService.bars.barControllerUpdateBarV1({
        id: bar.id,
        requestBody: {
          ...formData,
          ownerId: bar.owner.id,
        },
      })
      onBarUpdated(updatedBar)
      toast.success("Informations mises à jour avec succès")
    } catch (error) {
      console.error("Failed to update bar", error)
      toast.error("Erreur lors de la mise à jour")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Modifier les informations</CardTitle>
        <CardDescription>
          Mettez à jour les coordonnées de votre établissement.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-2">
          <Label htmlFor="name">
            Nom du bar <span className="text-destructive">*</span>
          </Label>
          <Input
            id="name"
            value={formData.name}
            onChange={e => {
              setFormData({ ...formData, name: e.target.value })
              if (errors.name) setErrors({ ...errors, name: undefined })
            }}
            className={errors.name ? "border-destructive" : ""}
          />
          {errors.name && (
            <p className="text-sm text-destructive">{errors.name}</p>
          )}
        </div>
        <div className="grid gap-2">
          <Label htmlFor="address">
            Adresse <span className="text-destructive">*</span>
          </Label>
          <Input
            id="address"
            value={formData.address}
            onChange={e => {
              setFormData({ ...formData, address: e.target.value })
              if (errors.address) setErrors({ ...errors, address: undefined })
            }}
            className={errors.address ? "border-destructive" : ""}
          />
          {errors.address && (
            <p className="text-sm text-destructive">{errors.address}</p>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label htmlFor="phone">
              Téléphone <span className="text-destructive">*</span>
            </Label>
            <Input
              id="phone"
              value={formData.phone}
              onChange={e => {
                setFormData({ ...formData, phone: e.target.value })
                if (errors.phone) setErrors({ ...errors, phone: undefined })
              }}
              className={errors.phone ? "border-destructive" : ""}
            />
            {errors.phone && (
              <p className="text-sm text-destructive">{errors.phone}</p>
            )}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">
              Email <span className="text-destructive">*</span>
            </Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={e => {
                setFormData({ ...formData, email: e.target.value })
                if (errors.email) setErrors({ ...errors, email: undefined })
              }}
              className={errors.email ? "border-destructive" : ""}
            />
            {errors.email && (
              <p className="text-sm text-destructive">{errors.email}</p>
            )}
          </div>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="website">
            Site Web <span className="text-destructive">*</span>
          </Label>
          <Input
            id="website"
            value={formData.website}
            onChange={e => {
              setFormData({ ...formData, website: e.target.value })
              if (errors.website) setErrors({ ...errors, website: undefined })
            }}
            className={errors.website ? "border-destructive" : ""}
          />
          {errors.website && (
            <p className="text-sm text-destructive">{errors.website}</p>
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          <span className="text-destructive">*</span> Champs obligatoires
        </p>
        <div className="flex justify-end pt-4">
          <Button onClick={handleUpdate} disabled={isSaving}>
            {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isSaving ? "Enregistrement..." : "Enregistrer les modifications"}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
