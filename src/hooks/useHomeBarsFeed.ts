import { useEffect, useState } from "react"
import type { BarResDto } from "@/api/models/BarResDto"
import { apiService } from "@/services/api"
import { useGeolocation } from "@/hooks/useGeolocation"

export type HomeBarsFeedMode = "all" | "near" | "liked" | "recommended"

export function useHomeBarsFeed(
  mode: HomeBarsFeedMode,
  options?: { userId?: string; enabled?: boolean }
) {
  const enabled = options?.enabled !== false
  const userId = options?.userId
  const { getCurrentPosition } = useGeolocation()
  const [bars, setBars] = useState<BarResDto[]>([])
  const [loading, setLoading] = useState(enabled)

  useEffect(() => {
    if (!enabled) {
      setBars([])
      setLoading(false)
      return
    }

    let cancelled = false

    const run = async () => {
      setLoading(true)
      try {
        let userPositionLat: number | undefined
        let userPositionLong: number | undefined

        if (mode === "near") {
          const position = await getCurrentPosition()
          if (!position) {
            if (!cancelled) {
              setBars([])
              setLoading(false)
            }
            return
          }
          userPositionLat = position.latitude
          userPositionLong = position.longitude
        }

        const limit = mode === "near" ? 9 : mode === "recommended" ? 8 : 12

        const response = await apiService.bars.barControllerFindAllBarsV1({
          page: 1,
          limit,
          isNearToMe: mode === "near",
          recommended: mode === "recommended",
          liked: mode === "liked",
          ...(mode === "liked" && userId ? { userId } : {}),
          userPositionLat,
          userPositionLong,
        })

        const dtoList = response.data as unknown as BarResDto[]
        if (!cancelled) setBars(dtoList ?? [])
      } catch {
        if (!cancelled) setBars([])
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void run()

    return () => {
      cancelled = true
    }
  }, [enabled, mode, userId, getCurrentPosition])

  return { bars, loading }
}
