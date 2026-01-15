import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { BrowserRouter } from "react-router-dom"
import Login from "../Login"
import * as useAuthModule from "@/hooks/useAuth"

// Mock du useNavigate et useLocation
const mockNavigate = vi.fn()
const mockLocation = {
  pathname: "/login",
  state: null as { message?: string } | null,
  search: "",
  hash: "",
  key: "default",
}

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom")
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useLocation: () => mockLocation,
  }
})

// Mock du hook useAuth
const mockLogin = vi.fn()
const mockLoginWithGoogle = vi.fn()
const mockClearError = vi.fn()

vi.mock("@/hooks/useAuth", () => ({
  useAuth: vi.fn(),
}))

// Mock du GoogleLogin component
vi.mock("@react-oauth/google", () => ({
  GoogleLogin: vi.fn(() => <div>Google Login Mock</div>),
}))

// Mock de Capacitor
vi.mock("@capacitor/core", () => ({
  Capacitor: {
    isNativePlatform: () => false,
  },
}))

// Mock de GoogleNativeButton
vi.mock("@/components/ui/google-native-button", () => ({
  GoogleNativeButton: vi.fn(() => <div>Google Native Mock</div>),
}))

describe("Login Page", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockLocation.state = null
    vi.mocked(useAuthModule.useAuth).mockReturnValue({
      user: null,
      isAuthenticated: false,
      login: mockLogin,
      register: vi.fn(),
      loginWithGoogle: mockLoginWithGoogle,
      logout: vi.fn(),
      refreshProfile: vi.fn(),
      isLoading: false,
      error: null,
      clearError: mockClearError,
    })
  })

  it("should render login page with title and form", () => {
    render(
      <BrowserRouter>
        <Login />
      </BrowserRouter>
    )

    expect(screen.getByText(/connexion/i)).toBeInTheDocument()
    expect(
      screen.getByText(/entrez vos identifiants pour accéder à votre compte/i)
    ).toBeInTheDocument()
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/mot de passe/i)).toBeInTheDocument()
  })

  it("should display success message from registration", () => {
    mockLocation.state = {
      message: "Inscription réussie ! Vous pouvez maintenant vous connecter.",
    }

    render(
      <BrowserRouter>
        <Login />
      </BrowserRouter>
    )

    expect(
      screen.getByText(
        /inscription réussie ! vous pouvez maintenant vous connecter\./i
      )
    ).toBeInTheDocument()
  })

  it("should navigate to home after successful login", async () => {
    const user = userEvent.setup()
    mockLogin.mockResolvedValue({})

    render(
      <BrowserRouter>
        <Login />
      </BrowserRouter>
    )

    const emailInput = screen.getByLabelText(/email/i)
    const passwordInput = screen.getByLabelText(/mot de passe/i)

    await user.type(emailInput, "test@example.com")
    await user.type(passwordInput, "password123")

    const submitButton = screen.getByRole("button", { name: /se connecter/i })
    await user.click(submitButton)

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({
        email: "test@example.com",
        password: "password123",
      })
      expect(mockNavigate).toHaveBeenCalledWith("/")
    })
  })

  it("should display link to register page", () => {
    render(
      <BrowserRouter>
        <Login />
      </BrowserRouter>
    )

    const registerLink = screen.getByRole("link", { name: /créer un compte/i })
    expect(registerLink).toBeInTheDocument()
    expect(registerLink).toHaveAttribute("href", "/register")
  })

  it("should render decorative images", () => {
    render(
      <BrowserRouter>
        <Login />
      </BrowserRouter>
    )

    const images = screen.getAllByRole("img")
    expect(images.length).toBeGreaterThan(0)
  })
})
