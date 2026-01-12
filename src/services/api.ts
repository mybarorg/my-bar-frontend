import { apiUrl } from "@/config/app"
import { AuthService } from "@/api/services/AuthService"
import { UsersService } from "@/api/services/UsersService"
import { AxiosHttpRequest } from "@/api/core/AxiosHttpRequest"
import { LoginReqDto } from "@/api/models/LoginReqDto"
import { LoginResDto } from "@/api/models/LoginResDto"
import { RefreshResDto } from "@/api/models/RefreshResDto"
import { RegisterReqDto } from "@/api/models/RegisterReqDto"
import { UserResDto } from "@/api/models/UserResDto"
import { UserEventsService } from "@/api/services/UserEventsService"
import { UserEventResDto } from "@/api/models/UserEventResDto"
import { BarsService } from "@/api/services/BarsService"
import { OffsetPaginatedDto } from "@/api/models/OffsetPaginatedDto"
import { OpenAPI } from "@/api"
import { RatingsService } from "@/api/services/RatingsService"
import { BarResDto } from "@/api/models/BarResDto"
import { CreateRatingReqDto } from "@/api/models/CreateRatingReqDto"
import { RatingResDto } from "@/api/models/RatingResDto"
import { AttachmentsService } from "@/api/services/AttachmentsService"
import { AuthTokenService } from "./auth-token"
import { AxiosInterceptor } from "./axios-interceptor"

export interface Attachment {
  id: string
  publicUrl: string
  isFavorite: boolean
  objectTypeName: string
  objectId: string
}

class ApiService {
  private authService: AuthService
  private usersService: UsersService
  private userEventsService: UserEventsService
  private barsService: BarsService
  private ratingsService: RatingsService
  private attachmentsService: AttachmentsService

  constructor() {
    const config = {
      ...OpenAPI,
      BASE: apiUrl,
    }
    const httpRequest = new AxiosHttpRequest(config)
    this.authService = new AuthService(httpRequest)
    this.usersService = new UsersService(httpRequest)
    this.usersService = new UsersService(httpRequest)
    this.userEventsService = new UserEventsService(httpRequest)
    this.userEventsService = new UserEventsService(httpRequest)
    this.barsService = new BarsService(httpRequest)
    this.barsService = new BarsService(httpRequest)
    this.ratingsService = new RatingsService(httpRequest)
    this.attachmentsService = new AttachmentsService(httpRequest)

    // Initialiser le token au démarrage
    AuthTokenService.initializeToken()

    // Configurer les interceptors Axios
    AxiosInterceptor.setupInterceptors()
  }

  async login(credentials: LoginReqDto): Promise<LoginResDto> {
    try {
      const response = await this.authService.authControllerSignInV1({
        requestBody: credentials,
      })

      // Sauvegarder les tokens
      AuthTokenService.setTokens(response.accessToken, response.refreshToken)

      return response
    } catch (error) {
      console.error("Erreur lors de la connexion:", error)
      throw new Error("Échec de la connexion. Vérifiez vos identifiants.")
    }
  }

  async getCurrentUser(): Promise<UserResDto> {
    try {
      const user = await this.usersService.userControllerGetCurrentUserV1()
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
      await this.authService.authControllerRegisterV1({
        requestBody: userData,
      })
    } catch (error) {
      console.error("Erreur lors de l'inscription:", error)
      throw new Error("Échec de l'inscription. Vérifiez vos informations.")
    }
  }

  async logout(): Promise<void> {
    try {
      await this.authService.authControllerLogoutV1()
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
      const response = await this.authService.authControllerRefreshV1({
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
      const response = await this.authService.authControllerSignInWithGoogleV1({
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

  async getMyEvents(): Promise<UserEventResDto[]> {
    try {
      return await this.userEventsService.userEventControllerGetMyEventsV1()
    } catch (error) {
      console.error("Erreur lors de la récupération des événements:", error)
      throw error // Let the caller handle UI feedback or rethrow
    }
  }

  async countMyUpcomingEvents(): Promise<number> {
    try {
      return await this.userEventsService.userEventControllerCountUpcomingV1()
    } catch (error) {
      console.error("Erreur lors du comptage des événements:", error)
      return 0
    }
  }

  async updateOnboardingStatus(isOnboarded: boolean): Promise<void> {
    try {
      await this.usersService.userControllerUpdateOnboardingStatusV1({
        requestBody: { isOnboarded },
      })
    } catch (error) {
      console.error(
        "Erreur lors de la mise à jour du statut d'onboarding:",
        error
      )
      throw error
    }
  }

  async getBars({
    page = 1,
    limit = 10,
    isNearToMe = false,
    recommended = false,
    userPositionLat,
    userPositionLong,
  }: {
    page?: number
    limit?: number
    isNearToMe?: boolean
    recommended?: boolean
    userPositionLat?: number
    userPositionLong?: number
  } = {}): Promise<OffsetPaginatedDto> {
    try {
      return await this.barsService.barControllerFindAllBarsV1({
        page,
        limit,
        isNearToMe,
        recommended,
        userPositionLat,
        userPositionLong,
      })
    } catch (error) {
      console.error("Erreur lors de la récupération des bars:", error)
      throw error
    }
  }

  async getBar(id: string): Promise<BarResDto> {
    try {
      return await this.barsService.barControllerFindBarV1({ id })
    } catch (error) {
      console.error("Erreur lors de la récupération du bar:", error)
      throw error
    }
  }

  async getBarRatings(
    barId: string,
    page: number = 1,
    limit: number = 10
  ): Promise<OffsetPaginatedDto> {
    try {
      return await this.ratingsService.ratingControllerFindBarRatingsV1({
        barId,
        page,
        limit,
      })
    } catch (error) {
      console.error("Erreur lors de la récupération des avis:", error)
      throw error
    }
  }

  async createRating(data: CreateRatingReqDto): Promise<RatingResDto> {
    try {
      return await this.ratingsService.ratingControllerCreateV1({
        requestBody: data,
      })
    } catch (error) {
      console.error("Erreur lors de la création de l'avis:", error)
      throw error
    }
  }

  async getBarsInBounds(
    north: number,
    west: number,
    south: number,
    east: number
  ): Promise<BarResDto[]> {
    try {
      return await this.barsService.barControllerFindBarsInBoundsV1({
        northLat: north,
        westLng: west,
        southLat: south,
        eastLng: east,
      })
    } catch (error) {
      console.error("Erreur lors de la récupération des bars par zone:", error)
      throw error
    }
  }

  async getAttachments(
    objectType: string,
    objectId: string
  ): Promise<Attachment[]> {
    try {
      return await this.attachmentsService.attachmentControllerFindByObject({
        objectTypeName: objectType,
        objectId,
      })
    } catch (error) {
      console.error("Erreur lors de la récupération des pièces jointes:", error)
      throw error
    }
  }
}

export const apiService = new ApiService()
