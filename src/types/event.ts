export interface Event {
    id: number
    title: string
    image?: string
    barName: string
    date: string
    time?: string
    type?: string
    description?: string
    tag?: string // For "Prochainement", "Liké", etc.
}
