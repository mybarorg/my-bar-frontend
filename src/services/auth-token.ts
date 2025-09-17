import { OpenAPI } from "@/api/core/OpenAPI"

export class AuthTokenService {
  private static readonly TOKEN_KEY = "auth_token"
  private static readonly REFRESH_TOKEN_KEY = "refresh_token"

  static setTokens(accessToken: string, refreshToken: string): void {
    localStorage.setItem(this.TOKEN_KEY, accessToken)
    localStorage.setItem(this.REFRESH_TOKEN_KEY, refreshToken)

    // Configurer le token dans OpenAPI
    OpenAPI.TOKEN = accessToken
  }

  static getAccessToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY)
  }

  static getRefreshToken(): string | null {
    return localStorage.getItem(this.REFRESH_TOKEN_KEY)
  }

  static clearTokens(): void {
    localStorage.removeItem(this.TOKEN_KEY)
    localStorage.removeItem(this.REFRESH_TOKEN_KEY)

    // Supprimer le token d'OpenAPI
    OpenAPI.TOKEN = undefined
  }

  static isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split(".")[1]))
      const currentTime = Date.now() / 1000
      return payload.exp < currentTime
    } catch {
      return true
    }
  }

  static initializeToken(): void {
    const token = this.getAccessToken()
    if (token && !this.isTokenExpired(token)) {
      OpenAPI.TOKEN = token
    } else {
      this.clearTokens()
    }
  }
}
