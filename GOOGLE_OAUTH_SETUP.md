# Configuration Google OAuth avec @react-oauth/google

Ce document explique comment configurer et utiliser l'authentification Google dans l'application MyBar.

## Installation

La librairie `@react-oauth/google` a été installée et configurée dans l'application.

## Configuration

### 1. Variables d'environnement

Créez un fichier `.env` à la racine du projet avec la variable suivante :

```env
VITE_GOOGLE_CLIENT_ID=your_google_client_id_here
```

### 2. Obtenir un Client ID Google

1. Allez sur [Google Cloud Console](https://console.cloud.google.com/)
2. Créez un nouveau projet ou sélectionnez un projet existant
3. Activez l'API Google+ (ou Google Identity)
4. Allez dans "Identifiants" > "Créer des identifiants" > "ID client OAuth 2.0"
5. Configurez l'écran de consentement OAuth
6. Ajoutez les domaines autorisés :
   - Pour le développement : `http://localhost:5173`
   - Pour la production : votre domaine de production
7. Copiez le Client ID et ajoutez-le dans votre fichier `.env`

### 3. Configuration de l'application

L'application est déjà configurée avec :

- `GoogleOAuthProvider` dans `App.tsx`
- Composant `GoogleLogin` dans `Login.tsx`
- Hook `useAuth` avec la fonction `loginWithGoogle`

## Utilisation

### Frontend

Le composant `GoogleLogin` est déjà intégré dans la page de connexion. Il gère automatiquement :

- L'affichage du bouton Google
- La récupération du token JWT de Google
- L'appel à la fonction `loginWithGoogle`

### Backend (À implémenter)

Pour que l'authentification Google fonctionne complètement, vous devez implémenter côté backend :

1. **Endpoint de validation du token Google** :

   ```typescript
   POST / api / auth / google
   Body: {
     token: string
   }
   ```

2. **Validation du token** :
   - Vérifier le token avec l'API Google
   - Récupérer les informations utilisateur
   - Créer ou mettre à jour l'utilisateur en base
   - Retourner les tokens JWT de votre application

3. **Exemple d'implémentation** :

   ```typescript
   // Dans votre service API
   async loginWithGoogle(googleToken: string) {
     const response = await fetch('/api/auth/google', {
       method: 'POST',
       headers: {
         'Content-Type': 'application/json',
       },
       body: JSON.stringify({ token: googleToken }),
     });

     if (!response.ok) {
       throw new Error('Erreur lors de la connexion Google');
     }

     return response.json();
   }
   ```

## Personnalisation

### Style du bouton Google

Le composant `GoogleLogin` utilise les props suivantes pour le style :

```typescript
<GoogleLogin
  onSuccess={handleGoogleSuccess}
  onError={handleGoogleError}
  useOneTap={false}
  theme="outline"        // "outline" ou "filled"
  size="large"          // "large" ou "medium"
  width="100%"
  text="signin_with"    // "signin_with", "signup_with", "continue_with"
  shape="rectangular"   // "rectangular" ou "pill"
  logo_alignment="left" // "left" ou "center"
/>
```

### Gestion des erreurs

Les erreurs sont gérées dans le hook `useAuth` et affichées dans l'interface utilisateur.

## Sécurité

- Le token Google est envoyé uniquement à votre backend
- Le backend doit valider le token avec Google avant de créer une session
- Ne jamais exposer le Client Secret côté frontend

## Débogage

Pour déboguer l'authentification Google :

1. Vérifiez que `VITE_GOOGLE_CLIENT_ID` est correctement défini
2. Vérifiez la console du navigateur pour les erreurs
3. Vérifiez que les domaines sont autorisés dans Google Cloud Console
4. Testez avec différents navigateurs

## Prochaines étapes

1. Implémenter l'endpoint backend `/api/auth/google`
2. Tester l'authentification complète
3. Ajouter la gestion des erreurs spécifiques à Google
4. Implémenter la déconnexion Google si nécessaire
