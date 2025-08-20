import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { httpServices } from "../../services/http.service"
import { loginUrl } from "../../services/reqUrls.service"
import { toast } from "./toast-provider"

interface User {
  id: string
  name: string
  email: string
  avatar: string
  role: "admin" | "manager" | "member"
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  loading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Simulate checking for existing session
    const savedUser = localStorage.getItem("user")
    if (savedUser) {
      setUser(JSON.parse(savedUser))
    }
    setLoading(false)
  }, [])

  const login = async (email: string, password: string) => {
    try {
      setLoading(true)
      const response = await httpServices.postData(loginUrl, { email, password })

      localStorage.setItem("user", JSON.stringify(response.data.loginDetail))
      localStorage.setItem("accessToken", response.data.token)

      setUser(response.data.loginDetail)
    } catch (error: any) {
      toast({
        title: "Login failed",
        description: error?.message || ""
      })
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("user")
    localStorage.removeItem("accessToken")
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>{children}</AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
