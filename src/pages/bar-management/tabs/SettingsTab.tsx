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

interface SettingsTabProps {
  bar: BarResDto
  onBarUpdated: (updatedBar: BarResDto) => void
}

export function SettingsTab({ bar, onBarUpdated }: SettingsTabProps) {
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    phone: "",
    email: "",
    website: "",
  })
  const [isSaving, setIsSaving] = useState(false)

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

  const handleUpdate = async () => {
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
          <Label htmlFor="name">Nom du bar</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={e => setFormData({ ...formData, name: e.target.value })}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="address">Adresse</Label>
          <Input
            id="address"
            value={formData.address}
            onChange={e =>
              setFormData({ ...formData, address: e.target.value })
            }
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label htmlFor="phone">Téléphone</Label>
            <Input
              id="phone"
              value={formData.phone}
              onChange={e =>
                setFormData({ ...formData, phone: e.target.value })
              }
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={e =>
                setFormData({ ...formData, email: e.target.value })
              }
            />
          </div>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="website">Site Web</Label>
          <Input
            id="website"
            value={formData.website}
            onChange={e =>
              setFormData({ ...formData, website: e.target.value })
            }
          />
        </div>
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
