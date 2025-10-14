# Hook useGeolocation

Ce hook personnalisé gère la géolocalisation de l'utilisateur en utilisant le plugin Capacitor Geolocation.

## Fonctionnalités

- ✅ Récupération de la position actuelle de l'utilisateur
- ✅ Gestion des permissions (vérification et demande)
- ✅ Surveillance de la position en temps réel
- ✅ Gestion des erreurs avec messages explicites
- ✅ États de chargement et d'erreur
- ✅ Types TypeScript complets

## Utilisation

```typescript
import { useGeolocation } from '@/hooks/useGeolocation'

function MyComponent() {
  const {
    position,
    loading,
    error,
    permissionStatus,
    getCurrentPosition,
    watchPosition,
    clearWatch
  } = useGeolocation()

  // Récupérer la position actuelle
  const handleGetPosition = async () => {
    const pos = await getCurrentPosition()
    if (pos) {
      console.log('Position:', pos.latitude, pos.longitude)
    }
  }

  // Surveiller la position
  useEffect(() => {
    const watchId = watchPosition((newPosition) => {
      console.log('Nouvelle position:', newPosition)
    })

    return () => clearWatch(watchId)
  }, [])

  return (
    <div>
      {loading && <p>Chargement...</p>}
      {error && <p>Erreur: {error}</p>}
      {position && (
        <p>Position: {position.latitude}, {position.longitude}</p>
      )}
    </div>
  )
}
```

## API

### État retourné

- `position: Position | null` - Position actuelle de l'utilisateur
- `loading: boolean` - Indique si une opération est en cours
- `error: string | null` - Message d'erreur s'il y en a un
- `permissionStatus: 'granted' | 'denied' | 'prompt' | 'unknown'` - Statut des permissions

### Méthodes

- `getCurrentPosition(): Promise<Position | null>` - Récupère la position actuelle
- `watchPosition(callback: (position: Position) => void): string` - Surveille la position
- `clearWatch(watchId: string): void` - Arrête la surveillance
- `checkPermissions(): Promise<boolean>` - Vérifie les permissions
- `requestPermissions(): Promise<boolean>` - Demande les permissions

### Interface Position

```typescript
interface Position {
  latitude: number
  longitude: number
  accuracy?: number
  timestamp?: number
}
```

## Gestion des erreurs

Le hook gère automatiquement les erreurs courantes :

- **Code 1** : Permissions refusées
- **Code 2** : Position indisponible
- **Code 3** : Délai d'attente dépassé

## Permissions

Le hook vérifie automatiquement les permissions au montage et peut les demander si nécessaire. Les permissions sont requises pour :

- Récupérer la position actuelle
- Surveiller la position en temps réel

## Configuration

Le hook utilise les options suivantes par défaut :

- `enableHighAccuracy: true` - Précision maximale
- `timeout: 10000` - Délai d'attente de 10 secondes
- `maximumAge: 300000` - Cache de 5 minutes
