import { Routes, Route } from "react-router-dom"
import { ProtectedRoute } from "./components/ProtectedRoute"
import Dashboard from "./pages/Dashboard"
import Login from "./pages/Login"
import Register from "./pages/Register"
import NotMatch from "./pages/NotMatch"
import { AppLayout } from "./components/app-layout"

export default function Router() {
  return (
    <Routes>
      {/* Routes publiques */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Routes protégées */}
      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route path="/" element={<Dashboard />} />
      </Route>
      <Route path="*" element={<NotMatch />} />
    </Routes>
  )
}
