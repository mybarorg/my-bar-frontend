import { useNavigate } from "react-router-dom"
import { Bar } from "@/types/bar"
import { HorizontalList } from "./HorizontalList"
import { BarCard } from "@/components/BarCard"

interface BarsHorizontalListProps {
    title: string
    bars: Bar[]
    onViewAll?: () => void
}

export function BarsHorizontalList({ title, bars, onViewAll }: BarsHorizontalListProps) {
    const navigate = useNavigate()

    return (
        <HorizontalList
            title={title}
            onViewAll={onViewAll}
        >
            {bars.map((bar) => (
                <div key={bar.id} className="min-w-[280px] w-[280px] snap-center">
                    <BarCard
                        bar={bar}
                        onClick={() => navigate(`/bar/${bar.id}`)}
                    />
                </div>
            ))}
        </HorizontalList>
    )
}
