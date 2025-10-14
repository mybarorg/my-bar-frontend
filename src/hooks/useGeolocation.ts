import { useState, useEffect } from "react"
import { Geolocation } from "@capacitor/geolocation"
import { Capacitor } from "@capacitor/core"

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

  const checkPermissions = async () => {
    try {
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
  }

  const requestPermissions = async () => {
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
  }

  const getCurrentPosition = async (): Promise<Position | null> => {
    setState(prev => ({ ...prev, loading: true, error: null }))

    try {
      // Vérifier les permissions d'abord
      const hasPermission = await checkPermissions()
      if (!hasPermission) {
        const granted = await requestPermissions()
        if (!granted) {
          setState(prev => ({
            ...prev,
            loading: false,
            error: "Permissions de géolocalisation refusées",
          }))
          return null
        }
      }

      const position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000, // 5 minutes
      })

      const newPosition: Position = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy,
        timestamp: position.timestamp,
      }

      setState(prev => ({
        ...prev,
        position: newPosition,
        loading: false,
        error: null,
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
  }

  const watchPosition = (callback: (position: Position) => void) => {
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
  }

  const clearWatch = (watchId: string) => {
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
