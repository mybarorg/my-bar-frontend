import { apiUrl } from "@/config/app"
import type { LoginReqDto } from "@/api/models/LoginReqDto"
import type { LoginResDto } from "@/api/models/LoginResDto"
import type { RefreshResDto } from "@/api/models/RefreshResDto"
import type { RegisterReqDto } from "@/api/models/RegisterReqDto"
import type { UserResDto } from "@/api/models/UserResDto"
import { OpenAPI } from "@/api"
import { AuthTokenService } from "./auth-token"
import { AxiosInterceptor } from "./axios-interceptor"
import { ApiClient } from "@/api/ApiClient"
import { AxiosHttpRequest } from "@/api/core/AxiosHttpRequest"

export interface Attachment {
  id: string
  publicUrl: string
  isFavorite: boolean
  objectTypeName: string
  objectId: string
}

class ApiService extends ApiClient {
  constructor() {
    super(
      {
        ...OpenAPI,
        get TOKEN() {
          return OpenAPI.TOKEN
        },
        BASE: apiUrl,
      },
      AxiosHttpRequest
    )

    // Initialiser le token au démarrage
    AuthTokenService.initializeToken()

    // Configurer les interceptors Axios
    AxiosInterceptor.setupInterceptors()
  }

  async login(credentials: LoginReqDto): Promise<LoginResDto> {
    try {
      const response = await this.auth.authControllerSignInV1({
        requestBody: credentials,
      })

      AuthTokenService.setTokens(response.accessToken, response.refreshToken)

      return response
    } catch (error) {
      console.error("Erreur lors de la connexion:", error)
      throw new Error("Email ou mot de passe incorrect")
    }
  }

  async getCurrentUser(): Promise<UserResDto> {
    try {
      const user = await this.users.userControllerGetCurrentUserV1()
      return user
    } catch (error) {
      console.error(
        "Erreur lors de la récupération des infos utilisateur:",
        error
      )
      throw new Error("Impossible de récupérer les informations utilisateur")
    }
  }

  async register(userData: RegisterReqDto): Promise<void> {
    try {
      await this.auth.authControllerRegisterV1({
        requestBody: userData,
      })
    } catch (error) {
      console.error("Erreur lors de l'inscription:", error)
      throw new Error("Échec de l'inscription. Vérifiez vos informations.")
    }
  }

  async logout(): Promise<void> {
    try {
      await this.auth.authControllerLogoutV1()
    } catch (error) {
      console.error("Erreur lors de la déconnexion:", error)
      // On continue même si la déconnexion échoue côté serveur
    } finally {
      // Toujours supprimer les tokens locaux
      AuthTokenService.clearTokens()
    }
  }

  async refreshToken(refreshToken: string): Promise<RefreshResDto> {
    try {
      const response = await this.auth.authControllerRefreshV1({
        requestBody: { refreshToken },
      })

      // Mettre à jour les tokens
      AuthTokenService.setTokens(response.accessToken, response.refreshToken)

      return response
    } catch (error) {
      console.error("Erreur lors du refresh du token:", error)
      // Si le refresh échoue, supprimer les tokens
      AuthTokenService.clearTokens()
      throw new Error("Impossible de renouveler la session")
    }
  }

  async loginWithGoogle(googleToken: string): Promise<LoginResDto> {
    try {
      const response = await this.auth.authControllerSignInWithGoogleV1({
        requestBody: { googleToken },
      })

      // Sauvegarder les tokens
      AuthTokenService.setTokens(response.accessToken, response.refreshToken)

      return response
    } catch (error) {
      console.log("error", JSON.stringify(error, null, 2))
      console.error("Erreur lors de la connexion avec Google:", error)
      throw new Error("Échec de la connexion avec Google")
    }
  }
}

export const apiService = new ApiService()
