import React, { createContext, useContext, useState, useCallback } from 'react'
import { authService } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('medisync_user')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // ── 1. PATIENT / GENERAL LOGIN ─────────────────────────────────────────────
  const login = useCallback(async (email, password) => {
    setLoading(true)
    setError(null)
    try {
      const res = await authService.login({ email, password })
      const userData = {
        ...res.data.user,
        token: res.data.token,
      }
      setUser(userData)
      localStorage.setItem('medisync_user', JSON.stringify(userData))
      return { success: true }
    } catch (err) {
      const message = err.response?.data?.message || 'Login failed'
      setError(message)
      return { success: false, error: message }
    } finally {
      setLoading(false)
    }
  }, [])

  // ── 2. PATIENT SIGNUP ──────────────────────────────────────────────────────
  const register = useCallback(async (formData) => {
    setLoading(true)
    setError(null)
    try {
      const res = await authService.register({
        name: formData.firstName + ' ' + formData.lastName,
        email: formData.email,
        password: formData.password,
        phone: formData.phone || '',
      })
      const userData = {
        ...res.data.user,
        token: res.data.token,
      }
      setUser(userData)
      localStorage.setItem('medisync_user', JSON.stringify(userData))
      return { success: true }
    } catch (err) {
      const message = err.response?.data?.message || 'Registration failed'
      setError(message)
      return { success: false, error: message }
    } finally {
      setLoading(false)
    }
  }, [])

  // ── 3. PRACTITIONER ONBOARDING (ALIGNED & ADDED) ───────────────────────────
  const registerDoctor = useCallback(async (doctorPayload) => {
    setLoading(true)
    setError(null)
    try {
      const res = await authService.registerDoctor(doctorPayload)
      const userData = {
        ...res.data.user,
        token: res.data.token,
      }
      setUser(userData)
      localStorage.setItem('medisync_user', JSON.stringify(userData))
      return { success: true }
    } catch (err) {
      const message = err.response?.data?.message || 'Doctor onboarding failed'
      setError(message)
      return { success: false, error: message }
    } finally {
      setLoading(false)
    }
  }, [])

  // ── 4. LOGOUT & UTILITIES ──────────────────────────────────────────────────
  const logout = useCallback(() => {
    setUser(null)
    localStorage.removeItem('medisync_user')
  }, [])

  const clearError = useCallback(() => setError(null), [])

  return (
    <AuthContext.Provider value={{
      user, 
      loading, 
      error,
      login, 
      register, 
      registerDoctor, // ◄ Exported safely to fix form runtime dropouts!
      logout, 
      clearError,
      isAuthenticated: !!user
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be inside AuthProvider')
  return ctx
}