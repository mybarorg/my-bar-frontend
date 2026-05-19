import { useEffect } from "react"
import { useLocation } from "react-router-dom"

/**
 * Component that scrolls to top whenever the route changes
 */
export function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    globalThis.scrollTo(0, 0)
    document
      .querySelector<HTMLElement>("[data-cap-router-scroll]")
      ?.scrollTo(0, 0)
  }, [pathname])

  return null
}
