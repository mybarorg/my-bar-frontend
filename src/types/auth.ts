import { UserResDto } from "@/api/models/UserResDto"

export interface AuthContextType {
  user: UserResDto | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (userData: UserResDto) => void
  logout: () => void
  refreshProfile: () => Promise<void>
}
