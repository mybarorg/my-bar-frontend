import { Star, Clock, MapPin, Navigation, ArrowRight, Beer } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useNavigate } from "react-router-dom"
import { BarResDto } from "@/api"

interface MapBarCardProps {
    bar: BarResDto
    onClose: () => void
}

export function MapBarCard({ bar, onClose }: MapBarCardProps) {
    const navigate = useNavigate()

    const handleNavigation = () => {
        // Open native maps app
        const url = `https://www.google.com/maps/dir/?api=1&destination=${bar.latitude},${bar.longitude}`
        window.open(url, '_blank')
    }

    const handleViewDetails = () => {
        navigate(`/bar/${bar.id}`)
    }

    return (
        <div className="absolute left-4 right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] bg-background/95 backdrop-blur-md border border-border/50 rounded-xl shadow-lg overflow-hidden animate-in slide-in-from-bottom-10 fade-in duration-300 z-50">
            <div className="flex flex-col">
                {/* Header with Image and Basic Info */}
                <div className="relative h-32 w-full">
                    {bar.favoritePicture ? (<img
                        src={bar.favoritePicture}
                        alt={bar.name}
                        className="w-full h-full object-cover"
                    />) : <div className="flex h-full w-full items-center justify-center bg-muted">
                        <Beer className="h-10 w-10 text-muted-foreground/20" />
                    </div>}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                    <button
                        onClick={onClose}
                        className="absolute top-2 right-2 p-1.5 bg-black/40 hover:bg-black/60 rounded-full text-white backdrop-blur-sm transition-colors"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                    </button>
                    <div className="absolute bottom-3 left-3 right-3 text-white">
                        <div className="flex justify-between items-end">
                            <div>
                                <h3 className="font-bold text-xl leading-none mb-1">{bar.name}</h3>
                                <div className="flex items-center gap-1 text-sm text-gray-200">
                                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                    <span className="font-medium">{bar.rating}</span>
                                    <span>•</span>
                                    {/* <span className="truncate max-w-[150px]">{bar.specialties[0]}</span> */} //TODO: Replace later
                                </div>
                            </div>
                            {bar.is_happy_hour && (
                                <div className="bg-primary/90 text-primary-foreground px-2 py-0.5 rounded text-xs font-bold">
                                    Happy Hour
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Details Body */}
                <div className="p-4 space-y-3">
                    {/* Info Rows */}
                    <div className="space-y-2 text-sm">
                        <div className="flex items-start gap-2.5 text-muted-foreground">
                            <Clock className="w-4 h-4 mt-0.5 shrink-0" />
                            <div className="flex flex-col">
                                <span className={bar.is_open ? "text-green-500 font-medium" : "text-red-500 font-medium"}>
                                    {bar.is_open ? "Ouvert" : "Fermé"}
                                </span>
                                <span className="text-xs">Ferme à 02:00</span>
                            </div>
                        </div>

                        <div className="flex items-start gap-2.5 text-muted-foreground">
                            <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
                            <span>{bar.address}</span>
                        </div>

                        //TODO: Replace later
                        {/* Tags
                        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                            <Tag className="w-4 h-4 shrink-0 text-muted-foreground" />
                            <div className="flex gap-1.5">
                                {bar.tags?.map((tag, i) => (
                                    <span key={i} className="px-2 py-0.5 bg-secondary text-secondary-foreground rounded-full text-xs whitespace-nowrap">
                                        {tag}
                                    </span>
                                ))}
                                {(!bar.tags || bar.tags.length === 0) && (
                                    <span className="text-xs text-muted-foreground italic">Aucun tag</span>
                                )}
                            </div>
                        </div> */}
                    </div>

                    {/* Actions */}
                    <div className="grid grid-cols-2 gap-3 pt-1">
                        <Button
                            variant="outline"
                            className="w-full gap-2"
                            onClick={handleNavigation}
                        >
                            <Navigation className="w-4 h-4" />
                            Itinéraire
                        </Button>
                        <Button
                            className="w-full gap-2 bg-primary hover:bg-primary/90"
                            onClick={handleViewDetails}
                        >
                            Voir la fiche
                            <ArrowRight className="w-4 h-4" />
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}
