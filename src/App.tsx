import React from "react"
import { AuthProvider, useAuth } from "./components/hooks/auth-context"
import { ThemeProvider } from "./components/hooks/theme-provider"
import LoginPage from "./components/auth/login-page"
// import LoginPage from "./components/auth/delete-claude"
// import LoginPage from "./components/auth/delete-lovable"
import Dashboard from "./components/dashboard/dashboard"
import { Toaster } from "./components/ui/toaster"
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom"

function ProtectedRoute({ children }: { children: React.JSX.Element }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="flex items-center justify-center min-h-screen"><div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600" /></div>
  return user ? children : <Navigate to="/login" />
}

function GuestRoute({ children }: { children: React.JSX.Element }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="flex items-center justify-center min-h-screen"><div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600" /></div>
  return !user ? children : <Navigate to="/dashboard" />
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/dashboard" />} />
          </Routes>
        </Router>
        <Toaster />
      </AuthProvider>
    </ThemeProvider>
  )
}