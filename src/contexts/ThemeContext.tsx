import { Preferences } from "@capacitor/preferences"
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

const STORAGE_KEY = "theme"
const LOCAL_STORAGE_KEY = "shadcn-ui-theme"

export function ThemeProvider({
  children,
  defaultTheme = "system",
}: Readonly<{
  children: ReactNode
  defaultTheme?: string
}>) {
  const [theme, setTheme] = useState(
    () => localStorage.getItem(LOCAL_STORAGE_KEY) ?? defaultTheme
  )

  useEffect(() => {
    Preferences.get({ key: STORAGE_KEY }).then(({ value }) => {
      if (value && value !== theme) {
        setTheme(value)
      }
    })
  }, [])

  useEffect(() => {
    const root = document.documentElement

    if (theme === "system") {
      const mq = window.matchMedia("(prefers-color-scheme: dark)")

      const applySystem = () => {
        root.classList.remove("light", "dark")
        root.classList.add(mq.matches ? "dark" : "light")
      }

      applySystem()

      mq.addEventListener("change", applySystem)
      return () => mq.removeEventListener("change", applySystem)
    }

    root.classList.remove("light", "dark")
    root.classList.add(theme)
  }, [theme])

  const value = useMemo(
    () => ({
      theme,
      setTheme: (nextTheme: string) => {
        localStorage.setItem(LOCAL_STORAGE_KEY, nextTheme)
        Preferences.set({ key: STORAGE_KEY, value: nextTheme })
        setTheme(nextTheme)
      },
    }),
    [theme]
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
