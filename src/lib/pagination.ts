import type { OffsetPaginatedDto } from "@/api/models/OffsetPaginatedDto"

export function getOffsetPageItems<T>(
  response: Pick<OffsetPaginatedDto, "data"> | { data: T[] }
): T[] {
  const data = response?.data
  if (!data) return []
  return data as T[]
}
