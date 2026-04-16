import { useState, useEffect, useRef } from "react"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Loader2,
  Trash2,
  Plus,
  Image as ImageIcon,
  Star,
  X,
} from "lucide-react"
import { apiService } from "@/services/api"
import { AttachmentResDto } from "@/api/models/AttachmentResDto"
import { toast } from "sonner"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"

interface ImagesTabProps {
  barId: string
}

export function ImagesTab({ barId }: ImagesTabProps) {
  const [images, setImages] = useState<AttachmentResDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isUploading, setIsUploading] = useState(false)
  const [selectedImage, setSelectedImage] = useState<AttachmentResDto | null>(
    null
  )
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Avoid lint warning
  useEffect(() => {
    if (isUploading) {
      toast.info("Envoi en cours...")
    }
  }, [isUploading])

  const fetchImages = async () => {
    setIsLoading(true)
    try {
      const data =
        await apiService.attachments.attachmentControllerFindByObject({
          objectTypeName: "bar",
          objectId: barId,
        })
      setImages(data)
    } catch (error) {
      console.error("Failed to fetch images", error)
      toast.error("Impossible de charger les images")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchImages()
  }, [barId])

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    try {
      await apiService.attachments.attachmentControllerCreate({
        formData: {
          file,
          objectId: barId,
          objectTypeName: "bar",
        },
      })
      toast.success("Image ajoutée avec succès")
      fetchImages()
    } catch (error) {
      console.error("Upload failed", error)
      toast.error("Erreur lors de l'envoi de l'image")
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
  }

  const handleToggleFavorite = async (image: AttachmentResDto) => {
    if (image.isFavorite) {
      try {
        await apiService.attachments.attachmentControllerUpdate({
          id: image.id,
          requestBody: { isFavorite: false },
        })
        toast.success("Favori retiré")
        setImages(
          images.map(img =>
            img.id === image.id ? { ...img, isFavorite: false } : img
          )
        )
      } catch (error) {
        console.error("Failed to unset favorite", error)
        toast.error("Erreur")
      }
      return
    }

    const hasFavorite = images.some(img => img.isFavorite)
    if (hasFavorite) {
      toast.error("Une image est déjà favorite. Retirez-la d'abord.")
      return
    }

    try {
      await apiService.attachments.attachmentControllerSetAsFavorite({
        id: image.id,
      })
      toast.success("Image définie comme favorite")
      setImages(
        images.map(img =>
          img.id === image.id ? { ...img, isFavorite: true } : img
        )
      )
    } catch (error) {
      console.error("Failed to set favorite", error)
      toast.error("Erreur")
    }
  }

  const handleDelete = async (imageId: string) => {
    try {
      await apiService.attachments.attachmentControllerDelete({ id: imageId })
      toast.success("Image supprimée")
      setImages(images.filter(img => img.id !== imageId))
    } catch (error) {
      console.error("Delete failed", error)
      toast.error("Impossible de supprimer l'image")
    }
  }

  return (
    <Card className="border-none shadow-none bg-transparent">
      <CardHeader className="px-0 pt-0">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl font-bold">Galerie photo</CardTitle>
            <CardDescription>Gérez les photos (Max 5Mo)</CardDescription>
          </div>
          <Button onClick={() => fileInputRef.current?.click()}>
            <Plus className="mr-2 h-4 w-4" /> Ajouter
          </Button>
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/*"
            onChange={handleUpload}
          />
        </div>
      </CardHeader>
      <CardContent className="px-0">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center p-12 gap-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Chargement...</p>
          </div>
        ) : images.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed rounded-lg">
            <div className="mx-auto h-12 w-12 text-muted-foreground/50 mb-3">
              <ImageIcon className="h-12 w-12" />
            </div>
            <p className="text-sm text-muted-foreground">Aucune image</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <AnimatePresence mode="popLayout">
              {images.map(img => (
                <motion.div
                  key={img.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={cn(
                    "flex items-center gap-4 p-3 rounded-lg border bg-card transition-all",
                    img.isFavorite && "border-yellow-500/50 bg-yellow-500/5"
                  )}
                >
                  <div
                    role="button"
                    tabIndex={0}
                    className="h-16 w-16 shrink-0 rounded-md overflow-hidden bg-muted cursor-pointer hover:opacity-90 active:scale-95 transition-all"
                    onClick={() => setSelectedImage(img)}
                  >
                    <img
                      src={img.publicUrl}
                      alt="Thumbnail"
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {img.fileName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(img.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className={cn(
                        "h-8 w-8",
                        img.isFavorite
                          ? "text-yellow-500 hover:text-yellow-600"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                      onClick={() => handleToggleFavorite(img)}
                    >
                      <Star
                        className={cn(
                          "h-4 w-4",
                          img.isFavorite && "fill-current"
                        )}
                      />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:bg-destructive/10"
                      onClick={() => handleDelete(img.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* Full Screen Image Modal */}
        {selectedImage && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 animate-in fade-in duration-200">
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-4 right-4 text-white/70 hover:text-white hover:bg-white/10 h-10 w-10 z-[60]"
              onClick={() => setSelectedImage(null)}
            >
              <X className="h-6 w-6" />
            </Button>
            <img
              src={selectedImage.publicUrl}
              alt="Full view"
              className="max-h-[85vh] max-w-full rounded-md shadow-2xl object-contain"
            />
          </div>
        )}
      </CardContent>
    </Card>
  )
}
