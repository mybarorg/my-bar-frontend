import { Search as SearchIcon, MapPin } from "lucide-react"
import { cn } from "@/lib/utils"
import { useNavigate } from "react-router-dom"

interface SearchProps {
    placeholder?: string
    className?: string
    value?: string
    onChange?: (value: string) => void
    onFocus?: () => void
    onBlur?: () => void
    disabled?: boolean
}

export function Search({
    placeholder = "Rechercher un bar, un événement...",
    className,
    value,
    onChange,
    onFocus,
    onBlur,
    disabled = false
}: SearchProps) {
    const navigate = useNavigate()

    const handleMapClick = () => {
        navigate("/map")
    }

    return (
        <div className={cn(
            "flex items-center gap-3 w-full max-w-md mx-auto",
            className
        )}>
            {/* Champ de recherche */}
            <div className="floating-search flex-1">
                <div className="relative">
                    <input
                        type="text"
                        placeholder={placeholder}
                        value={value}
                        onChange={(e) => onChange?.(e.target.value)}
                        onFocus={onFocus}
                        onBlur={onBlur}
                        disabled={disabled}
                        className={cn(
                            "w-full h-12 px-4 pr-12",
                            "bg-transparent border-0 outline-none",
                            "text-foreground placeholder:text-muted-foreground",
                            "disabled:opacity-50 disabled:cursor-not-allowed",
                            "transition-all duration-200"
                        )}
                    />
                    <SearchIcon className="h-4 w-4 absolute right-4 top-1/2 transform -translate-y-1/2 text-muted-foreground pointer-events-none" />
                </div>
            </div>

            {/* Bouton carte */}
            <button
                onClick={handleMapClick}
                className={cn(
                    "floating-search-button",
                    "h-12 w-12 rounded-xl",
                    "flex items-center justify-center",
                    "text-muted-foreground hover:text-foreground",
                    "hover:bg-muted/30 transition-all duration-200",
                    "focus:outline-none focus:ring-2 focus:ring-primary/20"
                )}
                aria-label="Ouvrir la carte"
            >
                <MapPin className="h-5 w-5" />
            </button>
        </div>
    )
}
