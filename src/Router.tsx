import { Routes, Route, Navigate } from "react-router-dom"
import { AppLayout } from "./components/app-layout"
import { ProtectedRoute } from "./components/ProtectedRoute"
import NotMatch from "./pages/NotMatch"
import Dashboard from "./pages/Dashboard"
import Sample from "./pages/Sample"
import ComingSoon from "./pages/ComingSoon"
import Login from "./pages/Login"
import Register from "./pages/Register"

export default function Router() {
  return (
    <Routes>
      {/* Routes publiques */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Routes protégées */}
      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/pages">
          <Route path="sample" element={<Sample />} />
          <Route path="feature" element={<ComingSoon />} />
        </Route>
        <Route path="*" element={<NotMatch />} />
      </Route>
    </Routes>
  )
}
