# Architecture d'Authentification

## Vue d'ensemble

Cette application utilise une architecture d'authentification basée sur React Context et des hooks personnalisés, avec une séparation claire des responsabilités.

## Structure des fichiers

```
src/
├── contexts/
│   ├── AuthContext.tsx          # Contexte React pour l'état d'authentification
│   └── AuthContextProvider.tsx  # Provider du contexte avec logique métier
├── hooks/
│   └── useAuth.ts              # Hook personnalisé pour l'authentification
├── services/
│   └── api.ts                  # Service pour les appels API d'authentification
├── types/
│   └── auth.ts                 # Types TypeScript pour l'authentification
├── components/
│   └── ProtectedRoute.tsx      # Composant pour protéger les routes
└── pages/
    └── Login.tsx               # Page de connexion
```

## Composants principaux

### 1. AuthContext

- **Fichier**: `src/contexts/AuthContext.tsx`
- **Rôle**: Définit le contexte React pour partager l'état d'authentification
- **Export**: `AuthContext`

### 2. AuthProvider

- **Fichier**: `src/contexts/AuthContextProvider.tsx`
- **Rôle**: Fournit l'état d'authentification à l'application
- **Fonctionnalités**:
  - Gestion de l'état utilisateur
  - Persistance dans localStorage
  - Méthodes login/logout

### 3. useAuth Hook

- **Fichier**: `src/hooks/useAuth.ts`
- **Rôle**: Hook personnalisé pour interagir avec l'authentification
- **Fonctionnalités**:
  - Gestion des appels API
  - Gestion des états de chargement et d'erreur
  - Méthodes simplifiées pour login/logout

### 4. ApiService

- **Fichier**: `src/services/api.ts`
- **Rôle**: Service pour les appels API d'authentification
- **Fonctionnalités**:
  - Connexion utilisateur
  - Déconnexion
  - Refresh token

### 5. ProtectedRoute

- **Fichier**: `src/components/ProtectedRoute.tsx`
- **Rôle**: Composant pour protéger les routes privées
- **Fonctionnalités**:
  - Vérification de l'authentification
  - Redirection vers login si non authentifié
  - Écran de chargement

## Utilisation

### Dans un composant

```tsx
import { useAuth } from "@/hooks/useAuth"

function MyComponent() {
  const { user, isAuthenticated, login, logout, isLoading, error } = useAuth()

  // Utiliser les méthodes et l'état d'authentification
}
```

### Protection des routes

```tsx
import { ProtectedRoute } from "@/components/ProtectedRoute"

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
      </Route>
    </Routes>
  )
}
```

## Types TypeScript

```typescript
interface AuthContextType {
  user: LoginResDto | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (userData: LoginResDto) => void
  logout: () => void
}
```

## Flux d'authentification

1. **Connexion**:
   - L'utilisateur saisit ses identifiants
   - `useAuth.login()` appelle `ApiService.login()`
   - En cas de succès, l'utilisateur est stocké dans le contexte et localStorage
   - Redirection vers la page demandée

2. **Déconnexion**:
   - `useAuth.logout()` appelle `ApiService.logout()`
   - L'utilisateur est supprimé du contexte et localStorage
   - Redirection vers la page de login

3. **Protection des routes**:
   - `ProtectedRoute` vérifie `isAuthenticated`
   - Si non authentifié, redirection vers `/login`
   - Si authentifié, affichage du contenu protégé

## Configuration

L'application utilise les services API générés automatiquement par OpenAPI TypeScript Codegen dans le dossier `src/api/`.

## Sécurité

- Les tokens sont stockés dans localStorage (à améliorer avec httpOnly cookies en production)
- Les routes sont protégées côté client
- Gestion des erreurs d'authentification
- Refresh automatique des tokens (à implémenter)
