import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { BrowserRouter } from "react-router-dom"
import Register from "../Register"
import * as useAuthModule from "@/hooks/useAuth"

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
const mockRegister = vi.fn()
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

describe("Register Page", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(useAuthModule.useAuth).mockReturnValue({
      user: null,
      isAuthenticated: false,
      login: mockLogin,
      register: mockRegister,
      loginWithGoogle: mockLoginWithGoogle,
      logout: vi.fn(),
      refreshProfile: vi.fn(),
      isLoading: false,
      error: null,
      clearError: mockClearError,
    })
  })

  it("should render registration form with all fields", () => {
    render(
      <BrowserRouter>
        <Register />
      </BrowserRouter>
    )

    expect(screen.getByLabelText(/nom d'utilisateur/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/^email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/^mot de passe/i)).toBeInTheDocument()
    expect(
      screen.getByLabelText(/confirmer le mot de passe/i)
    ).toBeInTheDocument()
    expect(screen.getByLabelText(/bio/i)).toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: /créer un compte/i })
    ).toBeInTheDocument()
  })

  it("should submit form with valid data and navigate to login", async () => {
    const user = userEvent.setup()
    mockRegister.mockResolvedValue({})
    mockLogin.mockResolvedValue({})

    render(
      <BrowserRouter>
        <Register />
      </BrowserRouter>
    )

    const usernameInput = screen.getByLabelText(/nom d'utilisateur/i)
    const emailInput = screen.getByLabelText(/^email/i)
    const passwordInput = screen.getByLabelText(/^mot de passe/i)
    const confirmPasswordInput = screen.getByLabelText(
      /confirmer le mot de passe/i
    )
    const bioInput = screen.getByLabelText(/bio/i)

    await user.type(usernameInput, "testuser")
    await user.type(emailInput, "test@example.com")
    await user.type(passwordInput, "password123")
    await user.type(confirmPasswordInput, "password123")
    await user.type(bioInput, "This is my bio")

    const submitButton = screen.getByRole("button", {
      name: /créer un compte/i,
    })
    await user.click(submitButton)

    await waitFor(() => {
      expect(mockClearError).toHaveBeenCalled()
      expect(mockRegister).toHaveBeenCalledWith({
        username: "testuser",
        email: "test@example.com",
        password: "password123",
        confirmPassword: "password123",
        bio: "This is my bio",
      })
      expect(mockLogin).toHaveBeenCalledWith({
        email: "test@example.com",
        password: "password123",
      })
      expect(mockNavigate).toHaveBeenCalledWith("/")
    })
  })

  it("should submit form without bio (optional field)", async () => {
    const user = userEvent.setup()
    mockRegister.mockResolvedValue({})

    render(
      <BrowserRouter>
        <Register />
      </BrowserRouter>
    )

    const usernameInput = screen.getByLabelText(/nom d'utilisateur/i)
    const emailInput = screen.getByLabelText(/^email/i)
    const passwordInput = screen.getByLabelText(/^mot de passe/i)
    const confirmPasswordInput = screen.getByLabelText(
      /confirmer le mot de passe/i
    )

    await user.type(usernameInput, "testuser")
    await user.type(emailInput, "test@example.com")
    await user.type(passwordInput, "password123")
    await user.type(confirmPasswordInput, "password123")

    const submitButton = screen.getByRole("button", {
      name: /créer un compte/i,
    })
    await user.click(submitButton)

    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith({
        username: "testuser",
        email: "test@example.com",
        password: "password123",
        confirmPassword: "password123",
        bio: "",
      })
    })
  })

  it("should display API error message", () => {
    const errorMessage = "L'email existe déjà"
    vi.mocked(useAuthModule.useAuth).mockReturnValue({
      user: null,
      isAuthenticated: false,
      login: mockLogin,
      register: mockRegister,
      loginWithGoogle: mockLoginWithGoogle,
      logout: vi.fn(),
      refreshProfile: vi.fn(),
      isLoading: false,
      error: errorMessage,
      clearError: mockClearError,
    })

    render(
      <BrowserRouter>
        <Register />
      </BrowserRouter>
    )

    expect(screen.getByText(errorMessage)).toBeInTheDocument()
  })

  it("should disable form when loading", () => {
    vi.mocked(useAuthModule.useAuth).mockReturnValue({
      user: null,
      isAuthenticated: false,
      login: mockLogin,
      register: mockRegister,
      loginWithGoogle: mockLoginWithGoogle,
      logout: vi.fn(),
      refreshProfile: vi.fn(),
      isLoading: true,
      error: null,
      clearError: mockClearError,
    })

    render(
      <BrowserRouter>
        <Register />
      </BrowserRouter>
    )

    const usernameInput = screen.getByLabelText(/nom d'utilisateur/i)
    const emailInput = screen.getByLabelText(/^email/i)
    const passwordInput = screen.getByLabelText(/^mot de passe/i)
    const confirmPasswordInput = screen.getByLabelText(
      /confirmer le mot de passe/i
    )
    const bioInput = screen.getByLabelText(/bio/i)
    const submitButton = screen.getByRole("button", {
      name: /création du compte\.\.\./i,
    })

    expect(usernameInput).toBeDisabled()
    expect(emailInput).toBeDisabled()
    expect(passwordInput).toBeDisabled()
    expect(confirmPasswordInput).toBeDisabled()
    expect(bioInput).toBeDisabled()
    expect(submitButton).toBeDisabled()
  })

  it("should handle Google signup and navigate to home", async () => {
    const user = userEvent.setup()
    mockLoginWithGoogle.mockResolvedValue({})

    render(
      <BrowserRouter>
        <Register />
      </BrowserRouter>
    )

    const googleButton = screen.getByTestId("google-login-button")
    await user.click(googleButton)

    await waitFor(() => {
      expect(mockLoginWithGoogle).toHaveBeenCalledWith("mock-google-token-web")
      expect(mockNavigate).toHaveBeenCalledWith("/")
    })
  })

  it("should not navigate if registration fails", async () => {
    const user = userEvent.setup()
    // Mock console.error pour ne pas polluer la sortie des tests
    const consoleErrorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {})

    mockRegister.mockRejectedValue(new Error("Registration failed"))

    render(
      <BrowserRouter>
        <Register />
      </BrowserRouter>
    )

    const usernameInput = screen.getByLabelText(/nom d'utilisateur/i)
    const emailInput = screen.getByLabelText(/^email/i)
    const passwordInput = screen.getByLabelText(/^mot de passe/i)
    const confirmPasswordInput = screen.getByLabelText(
      /confirmer le mot de passe/i
    )

    await user.type(usernameInput, "testuser")
    await user.type(emailInput, "test@example.com")
    await user.type(passwordInput, "password123")
    await user.type(confirmPasswordInput, "password123")

    const submitButton = screen.getByRole("button", {
      name: /créer un compte/i,
    })
    await user.click(submitButton)

    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalled()
      expect(mockNavigate).not.toHaveBeenCalled()
      // Optionnel : vérifier que l'erreur a bien été loggée
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        "Erreur lors de l'inscription:",
        expect.any(Error)
      )
    })

    // Restaurer console.error
    consoleErrorSpy.mockRestore()
  })

  it("should handle missing Google credential", async () => {
    const user = userEvent.setup()
    const consoleErrorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {})

    render(
      <BrowserRouter>
        <Register />
      </BrowserRouter>
    )

    const googleButton = screen.getByTestId("google-login-empty")
    await user.click(googleButton)

    await waitFor(() => {
      expect(mockLoginWithGoogle).not.toHaveBeenCalled()
      expect(mockNavigate).not.toHaveBeenCalled()
      expect(consoleErrorSpy).toHaveBeenCalledWith("Aucun token reçu de Google")
    })

    consoleErrorSpy.mockRestore()
  })

  it("should handle Google login error", async () => {
    const user = userEvent.setup()
    const consoleErrorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {})

    render(
      <BrowserRouter>
        <Register />
      </BrowserRouter>
    )

    const googleButton = screen.getByTestId("google-login-error")
    await user.click(googleButton)

    await waitFor(() => {
      expect(mockLoginWithGoogle).not.toHaveBeenCalled()
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        "Erreur lors de l'inscription Google"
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

    render(
      <BrowserRouter>
        <Register />
      </BrowserRouter>
    )

    const googleButton = screen.getByTestId("google-login-button")
    await user.click(googleButton)

    await waitFor(() => {
      expect(mockLoginWithGoogle).toHaveBeenCalled()
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        "Erreur lors de l'inscription Google:",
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
    render(
      <BrowserRouter>
        <Register />
      </BrowserRouter>
    )

    expect(screen.getByTestId("google-native-button")).toBeInTheDocument()

    const googleButton = screen.getByTestId("google-native-button")
    await user.click(googleButton)

    await waitFor(() => {
      expect(mockSocialLogin).toHaveBeenCalled()
      expect(mockLoginWithGoogle).toHaveBeenCalledWith("native-token")
      expect(mockNavigate).toHaveBeenCalledWith("/")
    })
  })

  it("should handle native Google login error", async () => {
    const consoleErrorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {})

    mockIsNativePlatform.mockReturnValue(true)
    mockSocialLogin.mockRejectedValue(new Error("Native Error"))

    const user = userEvent.setup()
    render(
      <BrowserRouter>
        <Register />
      </BrowserRouter>
    )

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
})
