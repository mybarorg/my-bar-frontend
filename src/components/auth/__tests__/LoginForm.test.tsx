import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { LoginForm } from "../LoginForm"
import * as useAuthModule from "@/hooks/useAuth"

// Mock du hook useAuth
// Mock du hook useAuth
const mockLogin = vi.fn()
const mockLoginWithGoogle = vi.fn()
const mockClearError = vi.fn()

vi.mock("@/hooks/useAuth", () => ({
  useAuth: vi.fn(),
}))

// Mock du GoogleLogin component
// On expose plusieurs boutons pour simuler différents cas
vi.mock("@react-oauth/google", () => ({
  GoogleLogin: ({
    onSuccess,
    onError,
  }: {
    onSuccess: (res: unknown) => void
    onError: () => void
  }) => (
    <div>
      <button
        data-testid="google-login-button"
        onClick={() => onSuccess({ credential: "mock-google-token-web" })}
      >
        Google Login (Web)
      </button>
      <button data-testid="google-login-empty" onClick={() => onSuccess({})}>
        Google Login (Empty)
      </button>
      <button data-testid="google-login-error" onClick={onError}>
        Google Login (Error)
      </button>
    </div>
  ),
}))

const mockIsNativePlatform = vi.fn().mockReturnValue(false)

// Mock de Capacitor
vi.mock("@capacitor/core", () => ({
  Capacitor: {
    isNativePlatform: () => mockIsNativePlatform(),
  },
}))

// Mock de SocialLogin
const mockSocialLogin = vi.fn()
vi.mock("@capgo/capacitor-social-login", () => ({
  SocialLogin: {
    login: () => mockSocialLogin(),
  },
}))

// Mock de GoogleNativeButton
vi.mock("@/components/ui/google-native-button", () => ({
  GoogleNativeButton: vi.fn(({ onClick, label }) => (
    <button data-testid="google-native-button" onClick={onClick}>
      {label}
    </button>
  )),
}))

describe("LoginForm", () => {
  const mockOnSuccess = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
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
    mockIsNativePlatform.mockReturnValue(false)
    mockSocialLogin.mockReset()
  })

  it("should render login form with all fields", () => {
    render(<LoginForm onSuccess={mockOnSuccess} />)

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/mot de passe/i)).toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: /se connecter/i })
    ).toBeInTheDocument()
  })

  it("should submit form with valid credentials", async () => {
    const user = userEvent.setup()
    mockLogin.mockResolvedValue({})

    render(<LoginForm onSuccess={mockOnSuccess} />)

    const emailInput = screen.getByLabelText(/email/i)
    const passwordInput = screen.getByLabelText(/mot de passe/i)

    await user.type(emailInput, "test@example.com")
    await user.type(passwordInput, "password123")

    const submitButton = screen.getByRole("button", { name: /se connecter/i })
    await user.click(submitButton)

    await waitFor(() => {
      expect(mockClearError).toHaveBeenCalled()
      expect(mockLogin).toHaveBeenCalledWith({
        email: "test@example.com",
        password: "password123",
      })
      expect(mockOnSuccess).toHaveBeenCalled()
    })
  })

  it("should display API error message", () => {
    const errorMessage = "Identifiants invalides"
    vi.mocked(useAuthModule.useAuth).mockReturnValue({
      user: null,
      isAuthenticated: false,
      login: mockLogin,
      register: vi.fn(),
      loginWithGoogle: mockLoginWithGoogle,
      logout: vi.fn(),
      refreshProfile: vi.fn(),
      isLoading: false,
      error: errorMessage,
      clearError: mockClearError,
    })

    render(<LoginForm onSuccess={mockOnSuccess} />)

    expect(screen.getByText(errorMessage)).toBeInTheDocument()
  })

  it("should disable form when loading", () => {
    vi.mocked(useAuthModule.useAuth).mockReturnValue({
      user: null,
      isAuthenticated: false,
      login: mockLogin,
      register: vi.fn(),
      loginWithGoogle: mockLoginWithGoogle,
      logout: vi.fn(),
      refreshProfile: vi.fn(),
      isLoading: true,
      error: null,
      clearError: mockClearError,
    })

    render(<LoginForm onSuccess={mockOnSuccess} />)

    const emailInput = screen.getByLabelText(/email/i)
    const passwordInput = screen.getByLabelText(/mot de passe/i)
    const submitButton = screen.getByRole("button", {
      name: /connexion\.\.\./i,
    })

    expect(emailInput).toBeDisabled()
    expect(passwordInput).toBeDisabled()
    expect(submitButton).toBeDisabled()
  })

  it("should handle missing Google credential", async () => {
    const user = userEvent.setup()
    const consoleErrorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {})

    render(<LoginForm onSuccess={mockOnSuccess} />)

    const googleButton = screen.getByTestId("google-login-empty")
    await user.click(googleButton)

    await waitFor(() => {
      expect(mockLoginWithGoogle).not.toHaveBeenCalled()
      expect(mockOnSuccess).not.toHaveBeenCalled()
      expect(consoleErrorSpy).toHaveBeenCalledWith("Aucun token reçu de Google")
    })

    consoleErrorSpy.mockRestore()
  })

  it("should handle Google login error", async () => {
    const user = userEvent.setup()
    const consoleErrorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {})

    render(<LoginForm onSuccess={mockOnSuccess} />)

    const googleButton = screen.getByTestId("google-login-error")
    await user.click(googleButton)

    await waitFor(() => {
      expect(mockLoginWithGoogle).not.toHaveBeenCalled()
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        "Erreur lors de la connexion Google"
      )
    })

    consoleErrorSpy.mockRestore()
  })

  it("should handle Google login exception", async () => {
    const user = userEvent.setup()
    const consoleErrorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {})

    mockLoginWithGoogle.mockRejectedValue(new Error("Google Error"))

    render(<LoginForm onSuccess={mockOnSuccess} />)

    const googleButton = screen.getByTestId("google-login-button")
    await user.click(googleButton)

    await waitFor(() => {
      expect(mockLoginWithGoogle).toHaveBeenCalled()
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        "Erreur lors de la connexion Google:",
        expect.any(Error)
      )
    })

    consoleErrorSpy.mockRestore()
  })

  it("should handle native Google login success", async () => {
    mockIsNativePlatform.mockReturnValue(true)
    mockSocialLogin.mockResolvedValue({
      result: { idToken: "native-token" },
    })
    mockLoginWithGoogle.mockResolvedValue({})

    const user = userEvent.setup()
    render(<LoginForm onSuccess={mockOnSuccess} />)

    expect(screen.getByTestId("google-native-button")).toBeInTheDocument()

    const googleButton = screen.getByTestId("google-native-button")
    await user.click(googleButton)

    await waitFor(() => {
      expect(mockSocialLogin).toHaveBeenCalled()
      expect(mockLoginWithGoogle).toHaveBeenCalledWith("native-token")
      expect(mockOnSuccess).toHaveBeenCalled()
    })
  })

  it("should handle native Google login error", async () => {
    const consoleErrorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {})

    mockIsNativePlatform.mockReturnValue(true)
    mockSocialLogin.mockRejectedValue(new Error("Native Error"))

    const user = userEvent.setup()
    render(<LoginForm onSuccess={mockOnSuccess} />)

    const googleButton = screen.getByTestId("google-native-button")
    await user.click(googleButton)

    await waitFor(() => {
      expect(mockSocialLogin).toHaveBeenCalled()
      expect(mockLoginWithGoogle).not.toHaveBeenCalled()
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        "Erreur lors de la connexion Google:",
        expect.any(Error)
      )
    })

    consoleErrorSpy.mockRestore()
  })

  it("should handle Google login on web", async () => {
    const user = userEvent.setup()
    mockLoginWithGoogle.mockResolvedValue({})

    render(<LoginForm onSuccess={mockOnSuccess} />)

    const googleButton = screen.getByTestId("google-login-button")
    await user.click(googleButton)

    await waitFor(() => {
      expect(mockLoginWithGoogle).toHaveBeenCalledWith("mock-google-token-web")
      expect(mockOnSuccess).toHaveBeenCalled()
    })
  })

  it("should not call onSuccess if login fails", async () => {
    const user = userEvent.setup()
    // Mock console.error pour ne pas polluer la sortie des tests
    const consoleErrorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {})

    mockLogin.mockRejectedValue(new Error("Login failed"))

    render(<LoginForm onSuccess={mockOnSuccess} />)

    const emailInput = screen.getByLabelText(/email/i)
    const passwordInput = screen.getByLabelText(/mot de passe/i)

    await user.type(emailInput, "test@example.com")
    await user.type(passwordInput, "password123")

    const submitButton = screen.getByRole("button", { name: /se connecter/i })
    await user.click(submitButton)

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalled()
      expect(mockOnSuccess).not.toHaveBeenCalled()
      // Optionnel : vérifier que l'erreur a bien été loggée
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        "Erreur lors de la connexion:",
        expect.any(Error)
      )
    })

    // Restaurer console.error
    consoleErrorSpy.mockRestore()
  })
})
