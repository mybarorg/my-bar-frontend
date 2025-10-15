# Configuration Google Maps

## Configuration requise

1. **Clé API Google Maps** : Vous devez obtenir une clé API Google Maps depuis [Google Cloud Console](https://console.cloud.google.com/apis/credentials)

2. **Variables d'environnement** : Créez un fichier `.env` à la racine du projet avec :

   ```
   VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
   ```

3. **Permissions Android** : Ajoutez les permissions suivantes dans `android/app/src/main/AndroidManifest.xml` :

   ```xml
   <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
   <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
   ```

4. **Permissions iOS** : Ajoutez les permissions suivantes dans `ios/App/App/Info.plist` :
   ```xml
   <key>NSLocationWhenInUseUsageDescription</key>
   <string>Cette application utilise la localisation pour afficher les bars à proximité.</string>
   ```

## Utilisation

Le composant `MapComponent` utilise maintenant Google Maps au lieu de Leaflet. Les marqueurs sont automatiquement ajoutés avec des icônes personnalisées selon le statut d'ouverture des bars.

## Migration depuis Leaflet

- Les dépendances `leaflet`, `react-leaflet` et `@types/leaflet` ont été supprimées
- Le plugin `@capacitor/google-maps` est déjà installé
- La configuration est automatiquement gérée par Capacitor
