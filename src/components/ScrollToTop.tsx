import { useEffect } from "react"
import { useLocation } from "react-router-dom"

/**
 * Component that scrolls to top whenever the route changes
 */
export function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
    document
      .querySelector<HTMLElement>("[data-cap-router-scroll]")
      ?.scrollTo(0, 0)
  }, [pathname])

  return null
}
