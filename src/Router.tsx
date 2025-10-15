import { Routes, Route } from "react-router-dom"
import { ProtectedRoute } from "./components/ProtectedRoute"
import Login from "./pages/Login"
import Register from "./pages/Register"
import NotMatch from "./pages/NotMatch"
import { AppLayout } from "./components/app-layout"
import OnBoarding from "./pages/OnBoarding"
import Home from "./pages/Home"
import MapPage from "./pages/MapPage"
import Menu from "./pages/Menu"
import SearchPage from "./pages/SearchPage"

export default function Router() {
  return (
    <Routes>
      {/* Routes publiques */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/onboarding" element={<OnBoarding />} />

      <Route path="/map" element={<MapPage />} />
      {/* Routes protégées */}
      <Route element={<AppLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/search" element={<SearchPage />} />
      </Route>
      <Route element={<AppLayout />}>
        <Route path="/menu" element={<ProtectedRoute><Menu /></ProtectedRoute>} />
      </Route>
      <Route path="*" element={<NotMatch />} />
    </Routes>
  )
}
