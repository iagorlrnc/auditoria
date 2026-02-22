import { Routes, Route, Navigate } from "react-router-dom"
import { AuthLayout } from "./layouts/AuthLayout"
import { AppLayout } from "./layouts/AppLayout"
import { ProtectedRoute } from "./components/ProtectedRoute"

import Login from "./pages/Login"
import Register from "./pages/Register"
import Pendente from "./pages/Pendente"
import Dashboard from "./pages/Dashboard"
import AdminPanel from "./pages/AdminPanel"
import Analise from "./pages/Analise"

function App() {
  return (
    <Routes>
      {/* Public / Auth Routes */}
      <Route element={<AuthLayout />}>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/pendente" element={<Pendente />} />
      </Route>

      {/* Protected Routes (Require Approved Status) */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/analise" element={<Analise />} />
        </Route>
      </Route>

      {/* Admin Only Routes */}
      <Route element={<ProtectedRoute requiredAdmin />}>
        <Route element={<AppLayout />}>
          <Route path="/admin" element={<AdminPanel />} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
