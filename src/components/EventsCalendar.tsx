import { Calendar } from "@/components/ui/calendar"
import { Card } from "@/components/ui/card"

export function EventsCalendar() {
    return (
        <Card className="w-full py-0">
            <Calendar className="w-full" />
        </Card>
    )
}
