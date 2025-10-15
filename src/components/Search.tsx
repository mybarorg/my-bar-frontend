import { Input } from "@/components/ui/input"
import { Search as SearchIcon } from "lucide-react"
import { cn } from "@/lib/utils"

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
    return (
        <Input
            type="text"
            placeholder={placeholder}
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            onFocus={onFocus}
            onBlur={onBlur}
            disabled={disabled}
            className={cn(
                "relative h-10",
                className
            )}
            endIcon={
                <SearchIcon className="h-4 w-4 absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
            }
        />
    )
}
