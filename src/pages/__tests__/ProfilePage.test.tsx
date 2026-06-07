import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { BrowserRouter } from "react-router-dom"
import ProfilePage from "../ProfilePage"
import * as useAuthModule from "@/hooks/useAuth"
import type { UserResDto } from "@/api/models/UserResDto"

// Mock du hook useAuth
const mockLogout = vi.fn()
const { mockFindAllCategories, mockFindMyFavorites, mockToggleFavorite } =
  vi.hoisted(() => ({
    mockFindAllCategories: vi.fn(),
    mockFindMyFavorites: vi.fn(),
    mockToggleFavorite: vi.fn(),
  }))

vi.mock("@/hooks/useAuth", () => ({
  useAuth: vi.fn(),
}))

vi.mock("@/services/api", () => ({
  apiService: {
    menuCategories: {
      menuCategoryControllerFindAllV1: mockFindAllCategories,
    },
    userFavorites: {
      userFavoriteControllerFindMyFavoritesV1: mockFindMyFavorites,
      userFavoriteControllerToggleV1: mockToggleFavorite,
    },
  },
}))

// Mock des composants UI
vi.mock("@/components/ui/button", () => ({
  Button: ({
    children,
    onClick,
    variant,
    className,
  }: {
    children: React.ReactNode
    onClick?: () => void
    variant?: string
    className?: string
  }) => (
    <button
      data-testid="button"
      data-variant={variant}
      className={className}
      onClick={onClick}
    >
      {children}
    </button>
  ),
}))

vi.mock("@/components/ui/select", () => ({
  Select: ({
    children,
    value,
    onValueChange: _onValueChange,
  }: {
    children: React.ReactNode
    value?: string
    onValueChange?: (_value: string) => void
  }) => (
    <div data-testid="select" data-value={value}>
      {children}
    </div>
  ),
  SelectContent: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="select-content">{children}</div>
  ),
  SelectItem: ({
    children,
    value,
  }: {
    children: React.ReactNode
    value: string
  }) => (
    <div data-testid="select-item" data-value={value}>
      {children}
    </div>
  ),
  SelectTrigger: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="select-trigger">{children}</div>
  ),
  SelectValue: () => <span data-testid="select-value" />,
}))

vi.mock("@/components/ui/card", () => ({
  Card: ({
    children,
    className,
  }: {
    children: React.ReactNode
    className?: string
  }) => (
    <div data-testid="card" className={className}>
      {children}
    </div>
  ),
  CardContent: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="card-content">{children}</div>
  ),
  CardDescription: ({ children }: { children: React.ReactNode }) => (
    <p data-testid="card-description">{children}</p>
  ),
  CardHeader: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="card-header">{children}</div>
  ),
  CardTitle: ({ children }: { children: React.ReactNode }) => (
    <h3 data-testid="card-title">{children}</h3>
  ),
}))

vi.mock("@/components/ui/separator", () => ({
  Separator: () => <hr data-testid="separator" />,
}))

vi.mock("@/components/ui/avatar", () => ({
  Avatar: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="avatar">{children}</div>
  ),
  AvatarFallback: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="avatar-fallback">{children}</div>
  ),
  AvatarImage: ({ src, alt }: { src?: string; alt?: string }) => (
    <img data-testid="avatar-image" src={src} alt={alt} />
  ),
}))

vi.mock("@/components/ui/badge", () => ({
  Badge: ({
    children,
    variant,
  }: {
    children: React.ReactNode
    variant?: string
  }) => (
    <span data-testid="badge" data-variant={variant}>
      {children}
    </span>
  ),
}))

vi.mock("@/contexts/ThemeContext", () => ({
  useTheme: () => ({ theme: "system", setTheme: vi.fn() }),
}))

// Mock des icônes Lucide
vi.mock("lucide-react", () => ({
  LogOut: () => <svg data-testid="icon-logout" />,
  Mail: () => <svg data-testid="icon-mail" />,
  Settings: () => <svg data-testid="icon-settings" />,
  Calendar: () => <svg data-testid="icon-calendar" />,
  Loader2: () => <svg data-testid="icon-loader" />,
  Sun: () => <svg data-testid="icon-sun" />,
  Moon: () => <svg data-testid="icon-moon" />,
  Monitor: () => <svg data-testid="icon-monitor" />,
}))

const mockUser: UserResDto = {
  id: "user-1",
  username: "John Doe",
  email: "john.doe@example.com",
  image: "https://example.com/avatar.jpg",
  role: {
    id: "role-1",
    name: "USER",
  },
  createdAt: "2024-01-15T10:00:00Z",
  updatedAt: "2024-01-15T10:00:00Z",
  barMembers: [],
  bio: "Passionate about discovering new bars and cocktails!",
  isOnboarded: true,
}

const mockUserWithoutBio: UserResDto = {
  ...mockUser,
  bio: undefined,
}

describe("ProfilePage", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockFindAllCategories.mockResolvedValue({ data: [] })
    mockFindMyFavorites.mockResolvedValue({ data: [] })
    mockToggleFavorite.mockResolvedValue({ favorited: true })
  })

  describe("User Information Display", () => {
    beforeEach(() => {
      vi.mocked(useAuthModule.useAuth).mockReturnValue({
        user: mockUser,
        isAuthenticated: true,
        login: vi.fn(),
        register: vi.fn(),
        loginWithGoogle: vi.fn(),
        logout: mockLogout,
        refreshProfile: vi.fn(),
        isLoading: false,
        error: null,
        clearError: vi.fn(),
      })
    })

    it("should render profile page title", () => {
      render(<ProfilePage />)

      expect(screen.getByText("Mon Profil")).toBeInTheDocument()
      expect(
        screen.getByText("Gérez vos informations et paramètres")
      ).toBeInTheDocument()
    })

    it("should display user's username", () => {
      render(<ProfilePage />)

      expect(screen.getByText("John Doe")).toBeInTheDocument()
    })

    it("should display user's email", () => {
      render(<ProfilePage />)

      expect(screen.getByText("john.doe@example.com")).toBeInTheDocument()
    })

    it("should display user's avatar with correct src", () => {
      render(<ProfilePage />)

      const avatarImage = screen.getByTestId("avatar-image")
      expect(avatarImage).toHaveAttribute(
        "src",
        "https://example.com/avatar.jpg"
      )
      expect(avatarImage).toHaveAttribute("alt", "John Doe")
    })

    it("should display user initials in avatar fallback", () => {
      render(<ProfilePage />)

      expect(screen.getByText("JD")).toBeInTheDocument() // John Doe → JD
    })

    it("should display member badge", () => {
      render(<ProfilePage />)

      expect(screen.getByText("Membre")).toBeInTheDocument()
    })

    it("should display bio when user has bio", () => {
      render(<ProfilePage />)

      expect(screen.getByText("À propos")).toBeInTheDocument()
      expect(
        screen.getByText("Passionate about discovering new bars and cocktails!")
      ).toBeInTheDocument()
    })

    it("should not display bio section when user has no bio", () => {
      vi.mocked(useAuthModule.useAuth).mockReturnValue({
        user: mockUserWithoutBio,
        isAuthenticated: true,
        login: vi.fn(),
        register: vi.fn(),
        loginWithGoogle: vi.fn(),
        logout: mockLogout,
        refreshProfile: vi.fn(),
        isLoading: false,
        error: null,
        clearError: vi.fn(),
      })

      render(<ProfilePage />)

      expect(screen.queryByText("À propos")).not.toBeInTheDocument()
    })

    it("should display formatted creation date", () => {
      render(<ProfilePage />)

      expect(screen.getByText("Membre depuis")).toBeInTheDocument()
      // Date formatée en français: 15 janvier 2024
      expect(screen.getByText(/janvier 2024/i)).toBeInTheDocument()
    })
  })

  describe("Fallback Values", () => {
    it("should display fallback username when user has no username", () => {
      vi.mocked(useAuthModule.useAuth).mockReturnValue({
        user: { ...mockUser, username: "" },
        isAuthenticated: true,
        login: vi.fn(),
        register: vi.fn(),
        loginWithGoogle: vi.fn(),
        logout: mockLogout,
        refreshProfile: vi.fn(),
        isLoading: false,
        error: null,
        clearError: vi.fn(),
      })

      render(<ProfilePage />)

      expect(screen.getByText("Utilisateur")).toBeInTheDocument()
    })

    it("should display fallback email when user has no email", () => {
      vi.mocked(useAuthModule.useAuth).mockReturnValue({
        user: { ...mockUser, email: "" },
        isAuthenticated: true,
        login: vi.fn(),
        register: vi.fn(),
        loginWithGoogle: vi.fn(),
        logout: mockLogout,
        refreshProfile: vi.fn(),
        isLoading: false,
        error: null,
        clearError: vi.fn(),
      })

      render(<ProfilePage />)

      expect(screen.getByText("email@example.com")).toBeInTheDocument()
    })

    it("should display N/A when user has no creation date", () => {
      vi.mocked(useAuthModule.useAuth).mockReturnValue({
        user: { ...mockUser, createdAt: "" },
        isAuthenticated: true,
        login: vi.fn(),
        register: vi.fn(),
        loginWithGoogle: vi.fn(),
        logout: mockLogout,
        refreshProfile: vi.fn(),
        isLoading: false,
        error: null,
        clearError: vi.fn(),
      })

      render(<ProfilePage />)

      expect(screen.getByText("N/A")).toBeInTheDocument()
    })

    it("should display 'U' as initials when no username", () => {
      vi.mocked(useAuthModule.useAuth).mockReturnValue({
        user: { ...mockUser, username: "" },
        isAuthenticated: true,
        login: vi.fn(),
        register: vi.fn(),
        loginWithGoogle: vi.fn(),
        logout: mockLogout,
        refreshProfile: vi.fn(),
        isLoading: false,
        error: null,
        clearError: vi.fn(),
      })

      render(<ProfilePage />)

      expect(screen.getByText("U")).toBeInTheDocument()
    })
  })

  describe("Logout Functionality", () => {
    beforeEach(() => {
      vi.mocked(useAuthModule.useAuth).mockReturnValue({
        user: mockUser,
        isAuthenticated: true,
        login: vi.fn(),
        register: vi.fn(),
        loginWithGoogle: vi.fn(),
        logout: mockLogout,
        refreshProfile: vi.fn(),
        isLoading: false,
        error: null,
        clearError: vi.fn(),
      })
    })

    it("should render logout section", () => {
      render(<ProfilePage />)

      expect(screen.getByText("Déconnexion")).toBeInTheDocument()
      expect(
        screen.getByText("Se déconnecter de votre compte")
      ).toBeInTheDocument()
    })

    it("should call logout when clicking logout button", async () => {
      const user = userEvent.setup()

      render(<ProfilePage />)

      const logoutButton = screen.getByRole("button", {
        name: /se déconnecter/i,
      })
      await user.click(logoutButton)

      await waitFor(() => {
        expect(mockLogout).toHaveBeenCalledTimes(1)
      })
    })

    it("should display logout button with destructive variant", () => {
      render(<ProfilePage />)

      const logoutButton = screen
        .getAllByTestId("button")
        .find(btn => btn.textContent?.includes("Se déconnecter"))

      expect(logoutButton).toHaveAttribute("data-variant", "destructive")
    })
  })

  describe("UI Elements", () => {
    beforeEach(() => {
      vi.mocked(useAuthModule.useAuth).mockReturnValue({
        user: mockUser,
        isAuthenticated: true,
        login: vi.fn(),
        register: vi.fn(),
        loginWithGoogle: vi.fn(),
        logout: mockLogout,
        refreshProfile: vi.fn(),
        isLoading: false,
        error: null,
        clearError: vi.fn(),
      })
    })

    it("should render settings section title", () => {
      render(
        <BrowserRouter>
          <ProfilePage />
        </BrowserRouter>
      )

      expect(screen.getAllByText("Paramètres")[0]).toBeInTheDocument()
    })

    it("should render separator", () => {
      render(<ProfilePage />)

      expect(screen.getByTestId("separator")).toBeInTheDocument()
    })

    it("should display all icons", () => {
      render(<ProfilePage />)

      expect(screen.getAllByTestId("icon-mail")).toHaveLength(2)
      expect(screen.getByTestId("icon-calendar")).toBeInTheDocument()
      expect(screen.getAllByTestId("icon-logout")).toHaveLength(2)
      expect(screen.getAllByTestId("icon-monitor").length).toBeGreaterThan(0)
    })

    it("should render profile settings items", async () => {
      render(
        <BrowserRouter>
          <ProfilePage />
        </BrowserRouter>
      )

      await waitFor(() => {
        expect(screen.getAllByText("Paramètres").length).toBeGreaterThan(0)
        expect(
          screen.getByText("Recevoir les notifications par mail")
        ).toBeInTheDocument()
        expect(
          screen.getByText("Choisissez l'apparence de l'application")
        ).toBeInTheDocument()
      })
    })

    it("should render theme card", () => {
      render(<ProfilePage />)

      expect(screen.getByText("Thème")).toBeInTheDocument()
      expect(screen.getByTestId("select")).toBeInTheDocument()
    })
  })

  describe("Date Formatting", () => {
    it("should format date correctly in French locale", () => {
      vi.mocked(useAuthModule.useAuth).mockReturnValue({
        user: {
          ...mockUser,
          createdAt: "2023-06-15T14:30:00Z",
        },
        isAuthenticated: true,
        login: vi.fn(),
        register: vi.fn(),
        loginWithGoogle: vi.fn(),
        logout: mockLogout,
        refreshProfile: vi.fn(),
        isLoading: false,
        error: null,
        clearError: vi.fn(),
      })

      render(<ProfilePage />)

      expect(screen.getByText(/juin 2023/i)).toBeInTheDocument()
    })
  })

  describe("Initials Generation", () => {
    it("should generate correct initials for single word name", () => {
      vi.mocked(useAuthModule.useAuth).mockReturnValue({
        user: {
          ...mockUser,
          username: "Alice",
        },
        isAuthenticated: true,
        login: vi.fn(),
        register: vi.fn(),
        loginWithGoogle: vi.fn(),
        logout: mockLogout,
        refreshProfile: vi.fn(),
        isLoading: false,
        error: null,
        clearError: vi.fn(),
      })

      render(<ProfilePage />)

      expect(screen.getByText("A")).toBeInTheDocument()
    })

    it("should generate correct initials for multi-word name", () => {
      vi.mocked(useAuthModule.useAuth).mockReturnValue({
        user: {
          ...mockUser,
          username: "Alice Bob Charlie",
        },
        isAuthenticated: true,
        login: vi.fn(),
        register: vi.fn(),
        loginWithGoogle: vi.fn(),
        logout: mockLogout,
        refreshProfile: vi.fn(),
        isLoading: false,
        error: null,
        clearError: vi.fn(),
      })

      render(<ProfilePage />)

      expect(screen.getByText("ABC")).toBeInTheDocument()
    })
  })
})
