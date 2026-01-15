import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { BrowserRouter } from "react-router-dom"
import Home from "../Home"
import * as useAuthModule from "@/hooks/useAuth"
import { apiService } from "@/services/api"
import type { UserResDto } from "@/api/models/UserResDto"
import type { RoleResDto } from "@/api/models/RoleResDto"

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
    userEvents: {
      userEventControllerCountUpcomingV1: vi.fn(),
    },
  },
}))

// Mock des composants enfants
vi.mock("@/components/Search", () => ({
  Search: ({
    onClick,
    placeholder,
  }: {
    onClick?: () => void
    placeholder: string
  }) => (
    <div data-testid="search-component" onClick={onClick}>
      {placeholder}
    </div>
  ),
}))

vi.mock("@/components/home/CategorySection", () => ({
  CategorySection: () => <div data-testid="category-section">Categories</div>,
}))

vi.mock("@/components/home/QuickFilters", () => ({
  QuickFilters: ({
    onFilterClick,
  }: {
    onFilterClick: (id: string) => void
  }) => (
    <div data-testid="quick-filters" onClick={() => onFilterClick("filter-1")}>
      Quick Filters
    </div>
  ),
}))

vi.mock("@/components/home/BarsHorizontalList", () => ({
  BarsHorizontalList: ({
    title,
    onViewAll,
  }: {
    title: string
    onViewAll?: () => void
  }) => (
    <div data-testid="bars-horizontal-list">
      <span>{title}</span>
      {onViewAll && (
        <button data-testid={`view-all-${title}`} onClick={onViewAll}>
          View All
        </button>
      )}
    </div>
  ),
}))

vi.mock("@/components/home/EventCard", () => ({
  EventCard: ({
    event,
    onClick,
  }: {
    event: { id: number; title: string }
    onClick: () => void
  }) => (
    <div data-testid={`event-card-${event.id}`} onClick={onClick}>
      {event.title}
    </div>
  ),
}))

vi.mock("@/components/home/QRCodeSection", () => ({
  QRCodeSection: ({ count }: { count: number }) => (
    <div data-testid="qr-code-section">QR Code - {count} events</div>
  ),
}))

vi.mock("@/components/home/HorizontalList", () => ({
  HorizontalList: ({
    title,
    children,
  }: {
    title: string
    children: React.ReactNode
  }) => (
    <div data-testid="horizontal-list">
      <h3>{title}</h3>
      {children}
    </div>
  ),
}))

const mockUser: UserResDto = {
  id: "user-1",
  username: "testuser",
  email: "test@example.com",
  image: "",
  role: {
    id: "role-1",
    name: "USER",
  } as RoleResDto,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  barMembers: [],
  bio: undefined,
  isOnboarded: true,
}

describe("Home Page", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(
      apiService.userEvents.userEventControllerCountUpcomingV1
    ).mockResolvedValue(0)
  })

  describe("Loading State", () => {
    it("should display loading spinner when auth is loading", () => {
      vi.mocked(useAuthModule.useAuth).mockReturnValue({
        user: null,
        isAuthenticated: false,
        login: vi.fn(),
        register: vi.fn(),
        loginWithGoogle: vi.fn(),
        logout: vi.fn(),
        refreshProfile: vi.fn(),
        isLoading: true,
        error: null,
        clearError: vi.fn(),
      })

      render(
        <BrowserRouter>
          <Home />
        </BrowserRouter>
      )

      expect(document.querySelector(".animate-spin")).toBeInTheDocument()
    })
  })

  describe("Authenticated User", () => {
    beforeEach(() => {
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

    it("should render all main sections when loaded", async () => {
      render(
        <BrowserRouter>
          <Home />
        </BrowserRouter>
      )

      await waitFor(() => {
        expect(screen.getByTestId("search-component")).toBeInTheDocument()
        expect(screen.getByTestId("category-section")).toBeInTheDocument()
        expect(screen.getByTestId("quick-filters")).toBeInTheDocument()
        expect(screen.getAllByTestId("bars-horizontal-list")).toHaveLength(3)
      })
    })

    it("should fetch upcoming events count on mount", async () => {
      vi.mocked(
        apiService.userEvents.userEventControllerCountUpcomingV1
      ).mockResolvedValue(5)

      render(
        <BrowserRouter>
          <Home />
        </BrowserRouter>
      )

      await waitFor(() => {
        expect(
          apiService.userEvents.userEventControllerCountUpcomingV1
        ).toHaveBeenCalledTimes(1)
      })
    })

    it("should display QR code section when there are upcoming events", async () => {
      vi.mocked(
        apiService.userEvents.userEventControllerCountUpcomingV1
      ).mockResolvedValue(3)

      render(
        <BrowserRouter>
          <Home />
        </BrowserRouter>
      )

      await waitFor(() => {
        expect(screen.getByTestId("qr-code-section")).toBeInTheDocument()
        expect(screen.getByText(/QR Code - 3 events/i)).toBeInTheDocument()
      })
    })

    it("should not display QR code section when there are no upcoming events", async () => {
      vi.mocked(
        apiService.userEvents.userEventControllerCountUpcomingV1
      ).mockResolvedValue(0)

      render(
        <BrowserRouter>
          <Home />
        </BrowserRouter>
      )

      await waitFor(() => {
        expect(screen.queryByTestId("qr-code-section")).not.toBeInTheDocument()
      })
    })

    it("should handle API error gracefully", async () => {
      const consoleErrorSpy = vi
        .spyOn(console, "error")
        .mockImplementation(() => {})
      vi.mocked(
        apiService.userEvents.userEventControllerCountUpcomingV1
      ).mockRejectedValue(new Error("API Error"))

      render(
        <BrowserRouter>
          <Home />
        </BrowserRouter>
      )

      await waitFor(() => {
        expect(consoleErrorSpy).toHaveBeenCalled()
        expect(screen.queryByTestId("qr-code-section")).not.toBeInTheDocument()
      })

      consoleErrorSpy.mockRestore()
    })
  })

  describe("Guest User (Not Authenticated)", () => {
    beforeEach(() => {
      vi.mocked(useAuthModule.useAuth).mockReturnValue({
        user: null,
        isAuthenticated: false,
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

    it("should render home page for guest users", async () => {
      render(
        <BrowserRouter>
          <Home />
        </BrowserRouter>
      )

      await waitFor(() => {
        expect(screen.getByTestId("search-component")).toBeInTheDocument()
        expect(screen.getByTestId("category-section")).toBeInTheDocument()
      })
    })

    it("should not fetch upcoming events count for guest users", async () => {
      render(
        <BrowserRouter>
          <Home />
        </BrowserRouter>
      )

      await waitFor(() => {
        expect(
          apiService.userEvents.userEventControllerCountUpcomingV1
        ).not.toHaveBeenCalled()
      })
    })

    it("should not display QR code section for guest users", async () => {
      render(
        <BrowserRouter>
          <Home />
        </BrowserRouter>
      )

      await waitFor(() => {
        expect(screen.queryByTestId("qr-code-section")).not.toBeInTheDocument()
      })
    })
  })

  describe("User Interactions", () => {
    beforeEach(() => {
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

    it("should navigate to search page when clicking search bar", async () => {
      const user = userEvent.setup()

      render(
        <BrowserRouter>
          <Home />
        </BrowserRouter>
      )

      await waitFor(() => {
        expect(screen.getByTestId("search-component")).toBeInTheDocument()
      })

      const searchComponent = screen.getByTestId("search-component")
      await user.click(searchComponent)

      expect(mockNavigate).toHaveBeenCalledWith("/search")
    })

    it("should navigate to map page when clicking 'View All' on bars list", async () => {
      const user = userEvent.setup()

      render(
        <BrowserRouter>
          <Home />
        </BrowserRouter>
      )

      await waitFor(() => {
        expect(
          screen.getByTestId("view-all-Liste des bars")
        ).toBeInTheDocument()
      })

      const viewAllButton = screen.getByTestId("view-all-Liste des bars")
      await user.click(viewAllButton)

      expect(mockNavigate).toHaveBeenCalledWith("/map")
    })

    it("should navigate to event details when clicking on an event card", async () => {
      const user = userEvent.setup()

      render(
        <BrowserRouter>
          <Home />
        </BrowserRouter>
      )

      await waitFor(() => {
        expect(screen.getByTestId("event-card-1")).toBeInTheDocument()
      })

      const eventCard = screen.getByTestId("event-card-1")
      await user.click(eventCard)

      expect(mockNavigate).toHaveBeenCalledWith("/events/1")
    })

    it("should trigger filter click console log", async () => {
      const user = userEvent.setup()
      const consoleLogSpy = vi
        .spyOn(console, "log")
        .mockImplementation(() => {})

      render(
        <BrowserRouter>
          <Home />
        </BrowserRouter>
      )

      await waitFor(() => {
        expect(screen.getByTestId("quick-filters")).toBeInTheDocument()
      })

      await user.click(screen.getByTestId("quick-filters"))

      expect(consoleLogSpy).toHaveBeenCalledWith("Filter clicked:", "filter-1")
      consoleLogSpy.mockRestore()
    })

    it("should navigate to map page when clicking 'View All' on nearby bars list", async () => {
      const user = userEvent.setup()

      render(
        <BrowserRouter>
          <Home />
        </BrowserRouter>
      )

      await waitFor(() => {
        expect(
          screen.getByTestId("view-all-Bars à proximité")
        ).toBeInTheDocument()
      })

      const viewAllButton = screen.getByTestId("view-all-Bars à proximité")
      await user.click(viewAllButton)

      expect(mockNavigate).toHaveBeenCalledWith("/map")
    })

    it("should navigate to event details when clicking on a secondary event card", async () => {
      const user = userEvent.setup()

      render(
        <BrowserRouter>
          <Home />
        </BrowserRouter>
      )

      await waitFor(() => {
        expect(screen.getByTestId("event-card-2")).toBeInTheDocument()
      })

      const eventCard = screen.getByTestId("event-card-2")
      await user.click(eventCard)

      expect(mockNavigate).toHaveBeenCalledWith("/events/2")
    })
  })

  describe("Events Display", () => {
    beforeEach(() => {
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

    it("should display featured event (first event large)", async () => {
      render(
        <BrowserRouter>
          <Home />
        </BrowserRouter>
      )

      await waitFor(() => {
        expect(screen.getByTestId("event-card-1")).toBeInTheDocument()
        expect(screen.getByText("Soirée Jazz & Wine")).toBeInTheDocument()
      })
    })

    it("should display other events in horizontal list", async () => {
      render(
        <BrowserRouter>
          <Home />
        </BrowserRouter>
      )

      await waitFor(() => {
        expect(screen.getByTestId("horizontal-list")).toBeInTheDocument()
        expect(screen.getByText("Prochainement")).toBeInTheDocument()
        expect(screen.getByTestId("event-card-2")).toBeInTheDocument()
        expect(screen.getByTestId("event-card-3")).toBeInTheDocument()
      })
    })

    it("should display events section title", async () => {
      render(
        <BrowserRouter>
          <Home />
        </BrowserRouter>
      )

      await waitFor(() => {
        expect(
          screen.getByText("Événements à ne pas manquer")
        ).toBeInTheDocument()
      })
    })
  })

  describe("Bars Lists Display", () => {
    beforeEach(() => {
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

    it("should display all three bars lists with correct titles", async () => {
      render(
        <BrowserRouter>
          <Home />
        </BrowserRouter>
      )

      await waitFor(() => {
        expect(screen.getByText("Liste des bars")).toBeInTheDocument()
        expect(screen.getByText("Bars à proximité")).toBeInTheDocument()
        expect(screen.getByText("Recommandés pour vous")).toBeInTheDocument()
      })
    })

    it("should have view all buttons for first two bars lists", async () => {
      render(
        <BrowserRouter>
          <Home />
        </BrowserRouter>
      )

      await waitFor(() => {
        expect(
          screen.getByTestId("view-all-Liste des bars")
        ).toBeInTheDocument()
        expect(
          screen.getByTestId("view-all-Bars à proximité")
        ).toBeInTheDocument()
      })
    })
  })
})
