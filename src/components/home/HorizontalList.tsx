import { ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"

interface HorizontalListProps {
    title: string
    children: ReactNode
    onViewAll?: () => void
}

export function HorizontalList({ title, children, onViewAll }: HorizontalListProps) {
    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
                <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
                {onViewAll && (
                    <Button
                        variant="ghost"
                        size="sm"
                        className="text-primary hover:text-primary/80 hover:bg-primary/10 -mr-2"
                        onClick={onViewAll}
                    >
                        Voir tout <ArrowRight className="ml-1 h-4 w-4" />
                    </Button>
                )}
            </div>
            <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 scrollbar-hide snap-x snap-mandatory">
                {children}
            </div>
        </div>
    )
}
