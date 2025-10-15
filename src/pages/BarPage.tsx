import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"
import { motion } from "framer-motion"
import { Browser } from '@capacitor/browser'
import { PhoneService } from "@/services/phone"
import {
    MapPin,
    Star,
    Clock,
    Phone,
    Globe,
    Heart,
    Share2,
    ArrowLeft,
    Navigation,
    Calendar,
} from "lucide-react"
import { cn } from "@/lib/utils"
import bars from "@/mocks/bars_mocks"
import { Bar } from "@/types/bar"

export default function BarPage() {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const { isLoading } = useAuth()
    const [bar, setBar] = useState<Bar | null>(null)
    const [isFavorite, setIsFavorite] = useState(false)

    useEffect(() => {
        if (id) {
            const foundBar = bars.find(b => b.id === parseInt(id))
            setBar(foundBar || null)
        }
    }, [id])

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900 dark:border-gray-100"></div>
            </div>
        )
    }

    if (!bar) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
                <div className="floating-card text-center py-8">
                    <h2 className="text-xl font-semibold text-foreground mb-2">Bar introuvable</h2>
                    <p className="text-muted-foreground mb-4">Ce bar n'existe pas ou a été supprimé.</p>
                    <button
                        onClick={() => navigate(-1)}
                        className="floating-suggestion-button"
                    >
                        Retour
                    </button>
                </div>
            </div>
        )
    }

    const handleFavorite = () => {
        setIsFavorite(!isFavorite)
    }

    const handleShare = () => {
        if (navigator.share) {
            navigator.share({
                title: bar.name,
                text: `Découvrez ${bar.name}`,
                url: window.location.href,
            })
        } else {
            navigator.clipboard.writeText(window.location.href)
        }
    }

    const handleOpenWebsite = async () => {
        // URL par défaut si pas de site web spécifique
        const websiteUrl = `https://www.google.com/search?q=${encodeURIComponent(bar.name + ' ' + bar.address)}`

        try {
            await Browser.open({ url: websiteUrl })
        } catch (error) {
            console.error('Erreur lors de l\'ouverture du navigateur:', error)
            // Fallback vers window.open si Browser.open échoue
            window.open(websiteUrl, '_blank')
        }
    }

    const handleCall = async () => {
        if (!bar.phone) {
            alert('Aucun numéro de téléphone disponible pour ce bar')
            return
        }

        try {
            await PhoneService.callNumber(bar.phone)
        } catch (error) {
            console.error('Erreur lors de l\'appel:', error)
            alert('Impossible d\'ouvrir l\'application téléphonique')
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
            {/* Header avec image et boutons */}
            <div className="relative h-64 overflow-hidden">
                <img
                    src={bar.image}
                    alt={bar.name}
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />

                {/* Boutons header */}
                <div className="absolute top-4 left-4 right-4 flex justify-between items-center">
                    <button
                        onClick={() => navigate(-1)}
                        className="floating-search-button"
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </button>

                    <div className="flex gap-2">
                        <button
                            onClick={handleFavorite}
                            className={cn(
                                "floating-search-button",
                                isFavorite && "text-red-500"
                            )}
                        >
                            <Heart className={cn("h-5 w-5", isFavorite && "fill-current")} />
                        </button>
                        <button
                            onClick={handleShare}
                            className="floating-search-button"
                        >
                            <Share2 className="h-5 w-5" />
                        </button>
                    </div>
                </div>

                {/* Informations principales */}
                <div className="absolute bottom-4 left-4 right-4 z-30">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        className="floating-card"
                    >
                        <h1 className="text-2xl font-bold text-white mb-2">{bar.name}</h1>
                        <div className="flex items-center gap-2 text-white/90">
                            <MapPin className="h-4 w-4" />
                            <span className="text-sm">{bar.address}</span>
                        </div>
                        <div className="flex items-center gap-4 mt-3">
                            <div className="flex items-center gap-1">
                                <div className="flex">
                                    {[...Array(5)].map((_, i) => (
                                        <Star
                                            key={i}
                                            className={cn(
                                                "h-4 w-4",
                                                i < Math.floor(bar.rating)
                                                    ? "text-yellow-400 fill-current"
                                                    : "text-white/40"
                                            )}
                                        />
                                    ))}
                                </div>
                                <span className="text-sm text-white/90 ml-1">
                                    {bar.rating}/5
                                </span>
                            </div>
                            <div className="flex items-center gap-1 text-white/90">
                                <Clock className="h-4 w-4" />
                                <span className="text-sm">
                                    {bar.is_open ? "Ouvert" : "Fermé"}
                                </span>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Contenu principal */}
            <div className="px-4 pb-20 mt-4 relative z-0">
                {/* Spécialités */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="floating-card mb-4 relative z-10"
                >
                    <h3 className="text-lg font-semibold text-foreground mb-3">Spécialités</h3>
                    <div className="flex flex-wrap gap-2">
                        {bar.specialties.map((specialty, index) => (
                            <span
                                key={index}
                                className="floating-suggestion-button"
                            >
                                {specialty}
                            </span>
                        ))}
                    </div>
                </motion.div>

                {/* Actions rapides */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="floating-card mb-4"
                >
                    <h3 className="text-lg font-semibold text-foreground mb-3">Actions</h3>
                    <div className="grid grid-cols-2 gap-3">
                        <button className="floating-filter-button flex items-center justify-center gap-2 py-3">
                            <Navigation className="h-5 w-5" />
                            <span>Itinéraire</span>
                        </button>
                        <button
                            onClick={handleCall}
                            disabled={!bar.phone}
                            className={cn(
                                "floating-filter-button flex items-center justify-center gap-2 py-3",
                                !bar.phone && "opacity-50 cursor-not-allowed"
                            )}
                        >
                            <Phone className="h-5 w-5" />
                            <span>Appeler</span>
                        </button>
                        <button
                            onClick={handleOpenWebsite}
                            className="floating-filter-button flex items-center justify-center gap-2 py-3"
                        >
                            <Globe className="h-5 w-5" />
                            <span>Site web</span>
                        </button>
                        <button className="floating-filter-button flex items-center justify-center gap-2 py-3">
                            <Calendar className="h-5 w-5" />
                            <span>Réserver</span>
                        </button>
                    </div>
                </motion.div>

                {/* Informations détaillées */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="floating-card mb-4"
                >
                    <h3 className="text-lg font-semibold text-foreground mb-3">Informations</h3>
                    <div className="space-y-3">
                        <div className="flex items-center gap-3">
                            <MapPin className="h-5 w-5 text-muted-foreground" />
                            <span className="text-foreground">{bar.address}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <Clock className="h-5 w-5 text-muted-foreground" />
                            <span className="text-foreground">
                                {bar.is_open ? "Ouvert maintenant" : "Fermé"}
                            </span>
                        </div>
                        <div className="flex items-center gap-3">
                            <Star className="h-5 w-5 text-muted-foreground" />
                            <span className="text-foreground">
                                Note: {bar.rating}/5
                            </span>
                        </div>
                    </div>
                </motion.div>

                {/* Événements à venir (placeholder) */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="floating-card"
                >
                    <h3 className="text-lg font-semibold text-foreground mb-3">Événements à venir</h3>
                    <div className="text-center py-8">
                        <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">
                            Aucun événement programmé pour le moment
                        </p>
                    </div>
                </motion.div>
            </div>
        </div>
    )
}
