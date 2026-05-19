import {
  createContext,
  ReactNode,
  use,
  useEffect,
  useMemo,
  useState,
} from "react"

type ThemeType = {
  theme: string
  setTheme: (theme: string) => void
}

export const ThemeContext = createContext<ThemeType | null>(null)

export function ThemeProvider({
  children,
  defaultTheme = "system",
  storageKey = "shadcn-ui-theme",
}: Readonly<{
  children: ReactNode
  defaultTheme?: string
  storageKey?: string
}>) {
  const [theme, setTheme] = useState(
    () => localStorage.getItem(storageKey) ?? defaultTheme
  )

  useEffect(() => {
    const root = globalThis.document.documentElement

    root.classList.remove("light", "dark")

    if (theme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")
        .matches
        ? "dark"
        : "light"

      root.classList.add(systemTheme)
      return
    }

    root.classList.add(theme)
  }, [theme])

  const value = useMemo(
    () => ({
      theme,
      setTheme: (nextTheme: string) => {
        localStorage.setItem(storageKey, nextTheme)
        setTheme(nextTheme)
      },
    }),
    [theme, storageKey]
  )

  return <ThemeContext value={value}>{children}</ThemeContext>
}

export function useTheme(): ThemeType {
  const context = use(ThemeContext)

  if (context === null) {
    throw new Error("useTheme must be used within a ThemeProvider")
  }

  return context
}
