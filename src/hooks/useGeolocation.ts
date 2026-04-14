import { useState, useEffect, useCallback } from "react"
import { Geolocation } from "@capacitor/geolocation"
import { Capacitor } from "@capacitor/core"
import { Preferences } from "@capacitor/preferences"

let globalPositionPromise: Promise<Position | null> | null = null
let globalPositionCacheTime: number = 0

export interface Position {
  latitude: number
  longitude: number
  accuracy?: number
  timestamp?: number
}

export interface GeolocationState {
  position: Position | null
  loading: boolean
  error: string | null
  permissionStatus: "granted" | "denied" | "prompt" | "unknown"
}

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    position: null,
    loading: false,
    error: null,
    permissionStatus: "unknown",
  })

  const checkPermissions = useCallback(async () => {
    try {
      // Check fallback first
      const fallbackStr = await Preferences.get({ key: "city_fallback" })
      if (fallbackStr.value) {
        setState(prev => ({ ...prev, permissionStatus: "granted" }))
        return true
      }

      const permissions = await Geolocation.checkPermissions()
      setState(prev => ({
        ...prev,
        permissionStatus:
          permissions.location === "granted" ? "granted" : "denied",
      }))
      return permissions.location === "granted"
    } catch (error) {
      console.error("Erreur lors de la vérification des permissions:", error)
      setState(prev => ({
        ...prev,
        permissionStatus: "denied",
        error: "Impossible de vérifier les permissions de géolocalisation",
      }))
      return false
    }
  }, [])

  const requestPermissions = useCallback(async () => {
    try {
      if (Capacitor.isNativePlatform()) {
        const permissions = await Geolocation.requestPermissions()
        setState(prev => ({
          ...prev,
          permissionStatus:
            permissions.location === "granted" ? "granted" : "denied",
        }))
        return permissions.location === "granted"
      }
      return true
    } catch (error) {
      console.error("Erreur lors de la demande de permissions:", error)
      setState(prev => ({
        ...prev,
        permissionStatus: "denied",
        error: "Impossible d'obtenir les permissions de géolocalisation",
      }))
      return false
    }
  }, [])

  const getCurrentPosition = useCallback(async (): Promise<Position | null> => {
    setState(prev => ({ ...prev, loading: true, error: null }))

    try {
      // Check for global city fallback first
      const fallbackStr = await Preferences.get({ key: "city_fallback" })
      if (fallbackStr.value) {
        const city = JSON.parse(fallbackStr.value)
        const mockPosition: Position = {
          latitude: city.lat,
          longitude: city.lng,
          accuracy: 100,
          timestamp: Date.now(),
        }
        setState(prev => ({
          ...prev,
          position: mockPosition,
          loading: false,
          error: null,
          permissionStatus: "granted", // Mock granted
        }))
        return mockPosition
      }

      // Vérifier les permissions d'abord
      const permissions = await Geolocation.checkPermissions()
      const hasPermission = permissions.location === "granted"

      if (!hasPermission) {
        if (Capacitor.isNativePlatform()) {
          const req = await Geolocation.requestPermissions()
          if (req.location !== "granted") {
            setState(prev => ({
              ...prev,
              loading: false,
              error: "Permissions de géolocalisation refusées",
              permissionStatus: "denied",
            }))
            return null
          }
        }
      }

      if (
        globalPositionPromise &&
        Date.now() - globalPositionCacheTime < 60000
      ) {
        const cachedPosition = await globalPositionPromise
        if (cachedPosition) {
          setState(prev => ({
            ...prev,
            position: cachedPosition,
            loading: false,
            error: null,
            permissionStatus: "granted",
          }))
          return cachedPosition
        }
      }

      globalPositionPromise = Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000, // 5 minutes
      }).then(position => ({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy,
        timestamp: position.timestamp,
      }))
      globalPositionCacheTime = Date.now()

      const newPosition = await globalPositionPromise

      setState(prev => ({
        ...prev,
        position: newPosition,
        loading: false,
        error: null,
        permissionStatus: "granted",
      }))

      return newPosition
    } catch (error: unknown) {
      let errorMessage = "Erreur lors de la récupération de la position"

      if (error && typeof error === "object" && "code" in error) {
        const errorCode = (error as { code: number }).code
        if (errorCode === 1) {
          errorMessage = "Permissions de géolocalisation refusées"
        } else if (errorCode === 2) {
          errorMessage = "Position indisponible"
        } else if (errorCode === 3) {
          errorMessage = "Délai d'attente dépassé"
        }
      }

      setState(prev => ({
        ...prev,
        loading: false,
        error: errorMessage,
      }))

      return null
    }
  }, [])

  const watchPosition = useCallback(
    async (callback: (position: Position) => void) => {
      // Check for global city fallback first
      const fallbackStr = await Preferences.get({ key: "city_fallback" })
      if (fallbackStr.value) {
        const city = JSON.parse(fallbackStr.value)
        const mockPosition: Position = {
          latitude: city.lat,
          longitude: city.lng,
          accuracy: 100,
          timestamp: Date.now(),
        }
        setState(prev => ({
          ...prev,
          position: mockPosition,
          permissionStatus: "granted",
        }))
        callback(mockPosition)
        return "mock-watch-id"
      }

      return Geolocation.watchPosition(
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000,
        },
        (position, error) => {
          if (error) {
            console.error("Erreur de surveillance de position:", error)
            return
          }

          if (position) {
            const newPosition: Position = {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              accuracy: position.coords.accuracy,
              timestamp: position.timestamp,
            }
            setState(prev => ({ ...prev, position: newPosition }))
            callback(newPosition)
          }
        }
      )
    },
    []
  )

  const clearWatch = (watchId: string) => {
    if (watchId === "mock-watch-id") return
    Geolocation.clearWatch({ id: watchId })
  }

  // Vérifier les permissions au montage du composant
  useEffect(() => {
    checkPermissions()
  }, [])

  return {
    ...state,
    getCurrentPosition,
    watchPosition,
    clearWatch,
    checkPermissions,
    requestPermissions,
  }
}
