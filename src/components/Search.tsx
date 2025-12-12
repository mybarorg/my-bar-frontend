import { Search as SearchIcon, X } from "lucide-react"
import { cn } from "@/lib/utils"

interface SearchProps {
    placeholder?: string
    className?: string
    value?: string
    onChange?: (value: string) => void
    onFocus?: () => void
    onBlur?: () => void
    disabled?: boolean
    onClick?: () => void
    readOnly?: boolean
}

export function Search({
    placeholder = "Rechercher un bar, un événement...",
    className,
    value,
    onChange,
    onFocus,
    onBlur,
    disabled = false,
    onClick,
    readOnly = false
}: SearchProps) {
    return (
        <div
            className={cn(
                "floating-search",
                "relative w-full max-w-md mx-auto",
                className
            )}
            onClick={onClick}
        >
            <div className="relative">
                <input
                    type="text"
                    placeholder={placeholder}
                    value={value}
                    onChange={(e) => onChange?.(e.target.value)}
                    onFocus={onFocus}
                    onBlur={onBlur}
                    disabled={disabled}
                    readOnly={readOnly}
                    className={cn(
                        "w-full h-12 px-4 pr-12",
                        "bg-transparent border-0 outline-none",
                        "text-foreground placeholder:text-muted-foreground",
                        "disabled:opacity-50 disabled:cursor-not-allowed",
                        "transition-all duration-200",
                        readOnly && "cursor-pointer"
                    )}
                />
                {value && value.length > 0 ? (
                    <button
                        type="button"
                        onClick={() => onChange?.("")}
                        className="h-4 w-4 absolute right-4 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                        aria-label="Effacer la recherche"
                    >
                        <X className="h-4 w-4" />
                    </button>
                ) : (
                    <SearchIcon className="h-4 w-4 absolute right-4 top-1/2 transform -translate-y-1/2 text-muted-foreground pointer-events-none" />
                )}
            </div>
        </div>
    )
}
