import { LoginResDto } from "@/api/models/LoginResDto"

export interface AuthContextType {
  user: LoginResDto | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (userData: LoginResDto) => void
  logout: () => void
}
