export type EventType = 'Concert' | 'Soirée' | 'Sport' | 'Culture' | 'Autre'

export interface Event {
    id: number
    title: string
    date: string // YYYY-MM-DD
    startTime: string // HH:mm
    endTime?: string // HH:mm
    barId: number
    type: EventType
    subType?: string // e.g., "Rock", "Jazz", "Karaoké"
    image?: string
    description: string
    location: string // City name
    barName?: string
    time?: string
    tag?: string
    tags?: string[]
}
