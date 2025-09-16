import axios, {
  AxiosResponse,
  AxiosError,
  InternalAxiosRequestConfig,
} from "axios"
import { AuthTokenService } from "./auth-token"
import { apiService } from "./api"

export class AxiosInterceptor {
  private static isRefreshing = false
  private static failedQueue: Array<{
    resolve: (value?: unknown) => void
    reject: (error?: unknown) => void
  }> = []

  static setupInterceptors() {
    // Interceptor pour les requêtes
    axios.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const token = AuthTokenService.getAccessToken()
        if (token && !AuthTokenService.isTokenExpired(token)) {
          config.headers.Authorization = `Bearer ${token}`
        }
        return config
      },
      (error: AxiosError) => {
        return Promise.reject(error)
      }
    )

    // Interceptor pour les réponses
    axios.interceptors.response.use(
      (response: AxiosResponse) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & {
          _retry?: boolean
        }

        if (error.response?.status === 401 && !originalRequest._retry) {
          if (this.isRefreshing) {
            // Si on est déjà en train de refresh, ajouter à la queue
            return new Promise((resolve, reject) => {
              this.failedQueue.push({ resolve, reject })
            })
              .then(() => {
                return axios(originalRequest)
              })
              .catch(err => {
                return Promise.reject(err)
              })
          }

          originalRequest._retry = true
          this.isRefreshing = true

          const refreshToken = AuthTokenService.getRefreshToken()
          if (refreshToken) {
            try {
              await apiService.refreshToken(refreshToken)

              // Traiter la queue des requêtes en attente
              this.processQueue(null)

              // Retry la requête originale
              return axios(originalRequest)
            } catch (refreshError) {
              this.processQueue(refreshError)
              AuthTokenService.clearTokens()

              // Rediriger vers la page de login
              window.location.href = "/login"
              return Promise.reject(refreshError)
            } finally {
              this.isRefreshing = false
            }
          } else {
            AuthTokenService.clearTokens()
            window.location.href = "/login"
            return Promise.reject(error)
          }
        }

        return Promise.reject(error)
      }
    )
  }

  private static processQueue(error: unknown) {
    this.failedQueue.forEach(({ resolve, reject }) => {
      if (error) {
        reject(error)
      } else {
        resolve()
      }
    })

    this.failedQueue = []
  }
}
