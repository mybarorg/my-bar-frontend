import { Routes, Route } from "react-router-dom"
import { Capacitor } from "@capacitor/core"
import { ProtectedRoute } from "./components/ProtectedRoute"
import { ScrollToTop } from "./components/ScrollToTop"
import Login from "./pages/Login"
import Register from "./pages/Register"
import NotMatch from "./pages/NotMatch"
import { AppLayout } from "./components/app-layout"
import OnboardingPage from "./pages/OnboardingPage"
import Home from "./pages/Home"
import MapPage from "./pages/MapPage"
import ProfilePage from "./pages/ProfilePage"
import SearchPage from "./pages/SearchPage"
import BarPage from "./pages/BarPage"
import BarMenuPage from "./pages/BarMenuPage"
import ReviewsPage from "./pages/ReviewsPage"
import ReviewFormPage from "./pages/ReviewFormPage"
import EventsPage from "./pages/EventsPage"
import EventDetailsPage from "./pages/EventDetailsPage"
import MyBarsPage from "./pages/MyBarsPage"
import BarManagementPage from "./pages/BarManagementPage"
import MyEventsPage from "./pages/MyEventsPage"
import BarsPage from "./pages/BarsPage"
import BarEventsPage from "./pages/BarEventsPage"
import SuggestBarPage from "./pages/SuggestBarPage"

export default function Router() {
  const routes = (
    <>
      <ScrollToTop />
      <Routes>
        {/* Routes publiques */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/onboarding" element={<OnboardingPage />} />

        <Route path="/map" element={<MapPage />} />
        <Route path="/map/:barId" element={<MapPage />} />
        {/* Routes protégées */}
        <Route element={<AppLayout />}>
          <Route path="/events" element={<EventsPage />} />
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/bars" element={<BarsPage />} />
          <Route path="/bar/:id" element={<BarPage />} />
          <Route path="/bar/:id/menu" element={<BarMenuPage />} />
          <Route path="/bar/:id/reviews" element={<ReviewsPage />} />
          <Route path="/bar/:id/review/new" element={<ReviewFormPage />} />
          <Route path="/bar/:id/events" element={<BarEventsPage />} />
          <Route path="/events/:id" element={<EventDetailsPage />} />
          <Route path="/suggest-bar" element={<SuggestBarPage />} />
          <Route
            path="/my-bars"
            element={
              <ProtectedRoute>
                <MyBarsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-events"
            element={
              <ProtectedRoute>
                <MyEventsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-bars/:barId/manage"
            element={
              <ProtectedRoute>
                <BarManagementPage />
              </ProtectedRoute>
            }
          />
        </Route>
        <Route element={<AppLayout />}>
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
        </Route>
        <Route path="*" element={<NotMatch />} />
      </Routes>
    </>
  )

  return Capacitor.isNativePlatform() ? (
    <div
      className="flex flex-1 min-h-0 flex-col overflow-y-auto overscroll-contain"
      data-cap-router-scroll=""
    >
      {routes}
    </div>
  ) : (
    routes
  )
}
