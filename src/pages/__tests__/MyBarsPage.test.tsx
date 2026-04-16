import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { BrowserRouter } from "react-router-dom"
import MyBarsPage from "../MyBarsPage"
import * as useAuthModule from "@/hooks/useAuth"
import { apiService } from "@/services/api"
import type { CancelablePromise } from "@/api/core/CancelablePromise"
import type { OffsetPaginatedDto } from "@/api/models/OffsetPaginatedDto"
import type { BarResDto } from "@/api/models/BarResDto"
import type { UserResDto } from "@/api/models/UserResDto"
import type { RoleResDto } from "@/api/models/RoleResDto"
import type { LightBarMemberResDto } from "@/api/models/LightBarMemberResDto"

// Mock du useNavigate
const mockNavigate = vi.fn()
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom")
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

// Mock du hook useAuth
vi.mock("@/hooks/useAuth", () => ({
  useAuth: vi.fn(),
}))

// Mock de l'API service
vi.mock("@/services/api", () => ({
  apiService: {
    bars: {
      barControllerGetCurrentBarV1: vi.fn(),
    },
  },
}))

// Mock des composants page-header
vi.mock("@/components/page-header", () => ({
  PageHeader: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="page-header">{children}</div>
  ),
  PageHeaderHeading: ({ children }: { children: React.ReactNode }) => (
    <h1 data-testid="page-header-heading">{children}</h1>
  ),
  PageHeaderDescription: ({ children }: { children: React.ReactNode }) => (
    <p data-testid="page-header-description">{children}</p>
  ),
}))

// Mock des composants UI
vi.mock("@/components/ui/card", () => ({
  Card: ({
    children,
    onClick,
    className,
  }: {
    children: React.ReactNode
    onClick?: () => void
    className?: string
  }) => (
    <div
      role="button"
      tabIndex={0}
      data-testid="card"
      className={className}
      onClick={onClick}
    >
      {children}
    </div>
  ),
  CardContent: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="card-content">{children}</div>
  ),
  CardFooter: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="card-footer">{children}</div>
  ),
}))

vi.mock("@/components/ui/badge", () => ({
  Badge: ({ children }: { children: React.ReactNode }) => (
    <span data-testid="badge">{children}</span>
  ),
}))

vi.mock("@/components/ui/button", () => ({
  Button: ({
    children,
    onClick,
  }: {
    children: React.ReactNode
    onClick?: () => void
  }) => (
    <button data-testid="button" onClick={onClick}>
      {children}
    </button>
  ),
}))

// Mock des icônes Lucide
vi.mock("lucide-react", () => ({
  Loader2: () => <svg data-testid="icon-loader" />,
  MapPin: () => <svg data-testid="icon-mappin" />,
  Store: () => <svg data-testid="icon-store" />,
  ArrowRight: () => <svg data-testid="icon-arrow" />,
}))

// Mock de framer-motion
vi.mock("framer-motion", () => ({
  motion: {
    div: ({
      children,
      ...props
    }: {
      children: React.ReactNode
      [key: string]: unknown
    }) => <div {...props}>{children}</div>,
  },
}))

// Helper pour créer des mocks de réponse API typés
const createMockApiResponse = (
  data: unknown[]
): CancelablePromise<OffsetPaginatedDto> => {
  return Promise.resolve({
    data,
    pagination: {
      total: data.length,
      limit: 100,
      afterCursor: null,
      beforeCursor: null,
    },
  }) as unknown as CancelablePromise<OffsetPaginatedDto>
}

const createNeverResolvingPromise =
  (): CancelablePromise<OffsetPaginatedDto> => {
    return new Promise(
      () => {}
    ) as unknown as CancelablePromise<OffsetPaginatedDto>
  }

const mockUser: UserResDto = {
  id: "user-1",
  username: "Test User",
  email: "test@example.com",
  image: "",
  role: {
    id: "role-1",
    name: "USER",
  } as RoleResDto,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  barMembers: [
    {
      id: "member-1",
      barId: "bar-1",
      role: {
        id: "role-owner",
        name: "OWNER",
      } as RoleResDto,
    } as LightBarMemberResDto,
    {
      id: "member-2",
      barId: "bar-2",
      role: {
        id: "role-admin",
        name: "ADMIN",
      } as RoleResDto,
    } as LightBarMemberResDto,
  ],
  bio: undefined,
  isOnboarded: true,
}

const mockBars: BarResDto[] = [
  {
    id: "bar-1",
    name: "Le Coin Sympa",
    address: "123 Rue de la Paix",
    city: "Paris",
    email: "contact@lecoinsympa.fr",
    favoritePicture: "https://example.com/bar1.jpg",
    owner: mockUser,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    is_open: true,
    is_happy_hour: false,
    favorites: [],
  },
  {
    id: "bar-2",
    name: "La Taverne",
    address: "456 Avenue des Champs",
    city: "Lyon",
    email: "hello@lataverne.fr",
    favoritePicture: undefined,
    owner: mockUser,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    is_open: true,
    is_happy_hour: false,
    favorites: [],
  },
  {
    id: "bar-3",
    name: "Le Sunset",
    address: "789 Boulevard du Soleil",
    city: "Marseille",
    email: "info@lesunset.fr",
    favoritePicture: "https://example.com/bar3.jpg",
    owner: mockUser,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    is_open: true,
    is_happy_hour: true,
    favorites: [],
  },
]

describe("MyBarsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(useAuthModule.useAuth).mockReturnValue({
      user: mockUser,
      isAuthenticated: true,
      login: vi.fn(),
      register: vi.fn(),
      loginWithGoogle: vi.fn(),
      logout: vi.fn(),
      refreshProfile: vi.fn(),
      isLoading: false,
      error: null,
      clearError: vi.fn(),
    })
  })

  describe("Page Header", () => {
    it("should render page title and description", async () => {
      vi.mocked(apiService.bars.barControllerGetCurrentBarV1).mockReturnValue(
        createMockApiResponse([])
      )

      render(
        <BrowserRouter>
          <MyBarsPage />
        </BrowserRouter>
      )

      await waitFor(() => {
        expect(screen.getByText("Mes Établissements")).toBeInTheDocument()
        expect(
          screen.getByText("Gérez vos bars, vos cartes et vos équipes.")
        ).toBeInTheDocument()
      })
    })
  })

  describe("Loading State", () => {
    it("should display loading spinner while fetching bars", () => {
      vi.mocked(apiService.bars.barControllerGetCurrentBarV1).mockReturnValue(
        createNeverResolvingPromise()
      )

      render(
        <BrowserRouter>
          <MyBarsPage />
        </BrowserRouter>
      )

      expect(screen.getByTestId("icon-loader")).toBeInTheDocument()
      expect(
        screen.getByText("Chargement de vos établissements...")
      ).toBeInTheDocument()
    })

    it("should call API on mount", async () => {
      vi.mocked(apiService.bars.barControllerGetCurrentBarV1).mockReturnValue(
        createMockApiResponse([])
      )

      render(
        <BrowserRouter>
          <MyBarsPage />
        </BrowserRouter>
      )

      await waitFor(() => {
        expect(
          apiService.bars.barControllerGetCurrentBarV1
        ).toHaveBeenCalledWith({
          limit: 100,
        })
      })
    })
  })

  describe("Empty State", () => {
    it("should display empty state when no bars", async () => {
      vi.mocked(apiService.bars.barControllerGetCurrentBarV1).mockReturnValue(
        createMockApiResponse([])
      )

      render(
        <BrowserRouter>
          <MyBarsPage />
        </BrowserRouter>
      )

      await waitFor(() => {
        expect(screen.getByText("Aucun établissement")).toBeInTheDocument()
        expect(
          screen.getByText(
            /Vous n'avez pas encore d'établissement associé à votre compte/i
          )
        ).toBeInTheDocument()
      })
    })

    it("should display store icon in empty state", async () => {
      vi.mocked(apiService.bars.barControllerGetCurrentBarV1).mockReturnValue(
        createMockApiResponse([])
      )

      render(
        <BrowserRouter>
          <MyBarsPage />
        </BrowserRouter>
      )

      await waitFor(() => {
        expect(screen.getAllByTestId("icon-store").length).toBeGreaterThan(0)
      })
    })
  })

  describe("Bars Display", () => {
    beforeEach(() => {
      vi.mocked(apiService.bars.barControllerGetCurrentBarV1).mockReturnValue(
        createMockApiResponse(mockBars)
      )
    })

    it("should display all bars", async () => {
      render(
        <BrowserRouter>
          <MyBarsPage />
        </BrowserRouter>
      )

      await waitFor(() => {
        expect(screen.getByText("Le Coin Sympa")).toBeInTheDocument()
        expect(screen.getByText("La Taverne")).toBeInTheDocument()
        expect(screen.getByText("Le Sunset")).toBeInTheDocument()
      })
    })

    it("should display bar addresses when available", async () => {
      render(
        <BrowserRouter>
          <MyBarsPage />
        </BrowserRouter>
      )

      await waitFor(() => {
        expect(
          screen.getByText("123 Rue de la Paix, Paris")
        ).toBeInTheDocument()
        expect(
          screen.getByText("456 Avenue des Champs, Lyon")
        ).toBeInTheDocument()
      })
    })

    it("should display full address with city", async () => {
      render(
        <BrowserRouter>
          <MyBarsPage />
        </BrowserRouter>
      )

      await waitFor(() => {
        expect(
          screen.getByText(/789 Boulevard du Soleil, Marseille/i)
        ).toBeInTheDocument()
      })
    })

    it("should display bar images when available", async () => {
      render(
        <BrowserRouter>
          <MyBarsPage />
        </BrowserRouter>
      )

      await waitFor(() => {
        const images = screen.getAllByRole("img")
        expect(images).toHaveLength(2) // bar1 and bar3 have images
        expect(images[0]).toHaveAttribute("src", "https://example.com/bar1.jpg")
        expect(images[0]).toHaveAttribute("alt", "Le Coin Sympa")
      })
    })

    it("should display placeholder icon when no image", async () => {
      render(
        <BrowserRouter>
          <MyBarsPage />
        </BrowserRouter>
      )

      await waitFor(() => {
        // La Taverne has no picture, should show Store icon
        expect(screen.getAllByTestId("icon-store").length).toBeGreaterThan(0)
      })
    })

    it("should display user role badge for each bar", async () => {
      render(
        <BrowserRouter>
          <MyBarsPage />
        </BrowserRouter>
      )

      await waitFor(() => {
        expect(screen.getByText("OWNER")).toBeInTheDocument()
        expect(screen.getByText("ADMIN")).toBeInTheDocument()
      })
    })

    it("should display manage button for each bar", async () => {
      render(
        <BrowserRouter>
          <MyBarsPage />
        </BrowserRouter>
      )

      await waitFor(() => {
        const manageButtons = screen.getAllByText("Gérer l'établissement")
        expect(manageButtons).toHaveLength(3)
      })
    })
  })

  describe("Navigation", () => {
    beforeEach(() => {
      vi.mocked(apiService.bars.barControllerGetCurrentBarV1).mockReturnValue(
        createMockApiResponse(mockBars)
      )
    })

    it("should navigate to bar management when clicking on card", async () => {
      const user = userEvent.setup()

      render(
        <BrowserRouter>
          <MyBarsPage />
        </BrowserRouter>
      )

      await waitFor(() => {
        expect(screen.getByText("Le Coin Sympa")).toBeInTheDocument()
      })

      const cards = screen.getAllByTestId("card")
      await user.click(cards[0])

      expect(mockNavigate).toHaveBeenCalledWith("/my-bars/bar-1/manage")
    })

    it("should navigate to correct bar ID", async () => {
      const user = userEvent.setup()

      render(
        <BrowserRouter>
          <MyBarsPage />
        </BrowserRouter>
      )

      await waitFor(() => {
        expect(screen.getByText("La Taverne")).toBeInTheDocument()
      })

      const cards = screen.getAllByTestId("card")
      await user.click(cards[1]) // Second bar

      expect(mockNavigate).toHaveBeenCalledWith("/my-bars/bar-2/manage")
    })
  })

  describe("Error Handling", () => {
    it("should handle API error gracefully", async () => {
      const consoleErrorSpy = vi
        .spyOn(console, "error")
        .mockImplementation(() => {})

      vi.mocked(apiService.bars.barControllerGetCurrentBarV1).mockRejectedValue(
        new Error("API Error")
      )

      render(
        <BrowserRouter>
          <MyBarsPage />
        </BrowserRouter>
      )

      await waitFor(() => {
        expect(consoleErrorSpy).toHaveBeenCalled()
        // Should show empty state on error
        expect(screen.getByText("Aucun établissement")).toBeInTheDocument()
      })

      consoleErrorSpy.mockRestore()
    })

    it("should set loading to false after error", async () => {
      const consoleErrorSpy = vi
        .spyOn(console, "error")
        .mockImplementation(() => {})

      vi.mocked(apiService.bars.barControllerGetCurrentBarV1).mockRejectedValue(
        new Error("API Error")
      )

      render(
        <BrowserRouter>
          <MyBarsPage />
        </BrowserRouter>
      )

      await waitFor(() => {
        // Loading spinner should disappear
        expect(screen.queryByTestId("icon-loader")).not.toBeInTheDocument()
      })

      consoleErrorSpy.mockRestore()
    })
  })

  describe("User without barMembers", () => {
    it("should not display role badges when user has no barMembers", async () => {
      vi.mocked(useAuthModule.useAuth).mockReturnValue({
        user: {
          ...mockUser,
          barMembers: [],
        },
        isAuthenticated: true,
        login: vi.fn(),
        register: vi.fn(),
        loginWithGoogle: vi.fn(),
        logout: vi.fn(),
        refreshProfile: vi.fn(),
        isLoading: false,
        error: null,
        clearError: vi.fn(),
      })

      vi.mocked(apiService.bars.barControllerGetCurrentBarV1).mockReturnValue(
        createMockApiResponse(mockBars)
      )

      render(
        <BrowserRouter>
          <MyBarsPage />
        </BrowserRouter>
      )

      await waitFor(() => {
        expect(screen.getByText("Le Coin Sympa")).toBeInTheDocument()
        expect(screen.queryByText("OWNER")).not.toBeInTheDocument()
        expect(screen.queryByText("ADMIN")).not.toBeInTheDocument()
      })
    })

    it("should handle null data in API response", async () => {
      vi.mocked(apiService.bars.barControllerGetCurrentBarV1).mockResolvedValue(
        {
          data: null,
          pagination: {
            total: 0,
            limit: 100,
            afterCursor: null,
            beforeCursor: null,
          },
        } as unknown as OffsetPaginatedDto
      )

      render(
        <BrowserRouter>
          <MyBarsPage />
        </BrowserRouter>
      )

      await waitFor(() => {
        expect(screen.getByText("Aucun établissement")).toBeInTheDocument()
      })
    })
  })

  describe("Address Display Edge Cases", () => {
    it("should display city only if address is missing", async () => {
      const mockBarCityOnly: BarResDto = {
        ...mockBars[0],
        id: "bar-city",
        name: "Bar City Only",
        address: "", // Empty string instead of undefined
        city: "Toulouse",
      }
      vi.mocked(apiService.bars.barControllerGetCurrentBarV1).mockReturnValue(
        createMockApiResponse([mockBarCityOnly])
      )

      render(
        <BrowserRouter>
          <MyBarsPage />
        </BrowserRouter>
      )

      await waitFor(() => {
        expect(screen.getByText("Bar City Only")).toBeInTheDocument()
        expect(screen.getByText("Toulouse")).toBeInTheDocument()
      })
    })

    it("should not display address section if both address and city are missing", async () => {
      const mockBarNoAddress: BarResDto = {
        ...mockBars[0],
        id: "bar-no-addr",
        name: "Bar No Address",
        address: "",
        city: "",
      }
      vi.mocked(apiService.bars.barControllerGetCurrentBarV1).mockReturnValue(
        createMockApiResponse([mockBarNoAddress])
      )

      render(
        <BrowserRouter>
          <MyBarsPage />
        </BrowserRouter>
      )

      await waitFor(() => {
        expect(screen.getByText("Bar No Address")).toBeInTheDocument()
        expect(screen.queryByTestId("icon-mappin")).not.toBeInTheDocument()
      })
    })
  })
})
