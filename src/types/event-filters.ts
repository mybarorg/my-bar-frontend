import type { EventType } from "@/types/event"

export const ALL_EVENT_FILTER = "All" as const

export type EventTypeFilter = EventType | typeof ALL_EVENT_FILTER

export type EventCityFilter =
  | typeof ALL_EVENT_FILTER
  | "Amiens"
  | "Paris"
  | "Lille"

export type EventFiltersState = {
  type: EventTypeFilter
  city: EventCityFilter
}
