import { Routes, Route } from "react-router-dom"
import { ProtectedRoute } from "./components/ProtectedRoute"
import Dashboard from "./pages/Dashboard"
import Login from "./pages/Login"
import Register from "./pages/Register"
import NotMatch from "./pages/NotMatch"
import { AppLayout } from "./components/app-layout"
import OnBoarding from "./pages/OnBoarding"

export default function Router() {
  return (
    <Routes>
      {/* Routes publiques */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/onboarding" element={<OnBoarding />} />

      {/* Routes protégées */}
      <Route element={<AppLayout />}>
        <Route path="/" element={<Dashboard />} />
      </Route>
      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route path="/test" element={<>Test</>} />
      </Route>
      <Route path="*" element={<NotMatch />} />
    </Routes>
  )
}
