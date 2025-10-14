import { Calendar as CalendarIcon, List } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { EventsCalendar } from "@/components/EventsCalendar"
import { EventsList } from "@/components/EventsList"

export function EventsTabs() {
    return (
        <Tabs defaultValue="calendar" className="px-4">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-semibold">Événements</h2>
                <TabsList>
                    <TabsTrigger value="calendar">
                        <CalendarIcon className="h-4 w-4" />
                        <span className="ml-2">Calendrier</span>
                    </TabsTrigger>
                    <TabsTrigger value="list">
                        <List className="h-4 w-4" />
                        <span className="ml-2">Liste</span>
                    </TabsTrigger>
                </TabsList>
            </div>
            <TabsContent value="calendar">
                <EventsCalendar />
            </TabsContent>
            <TabsContent value="list">
                <EventsList />
            </TabsContent>
        </Tabs>
    )
}
