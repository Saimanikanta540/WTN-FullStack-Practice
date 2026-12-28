import { useCallback, useMemo, useState } from 'react'
import {
  AuthContext,
  DEMO_AUTH_STORAGE_KEY,
  DEMO_CREDENTIALS,
  DEMO_USER,
} from './AuthContext.js'

function isValidDemoUser(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    value.id === DEMO_USER.id &&
    value.name === DEMO_USER.name &&
    value.email === DEMO_USER.email &&
    value.role === DEMO_USER.role &&
    !('password' in value)
  )
}

function readStoredSession() {
  try {
    const raw = window.sessionStorage.getItem(DEMO_AUTH_STORAGE_KEY)
    if (!raw) {
      return null
    }
    const parsed = JSON.parse(raw)
    if (!isValidDemoUser(parsed)) {
      window.sessionStorage.removeItem(DEMO_AUTH_STORAGE_KEY)
      return null
    }
    return {
      id: parsed.id,
      name: parsed.name,
      email: parsed.email,
      role: parsed.role,
    }
  } catch {
    try {
      window.sessionStorage.removeItem(DEMO_AUTH_STORAGE_KEY)
    } catch {
      // ignore storage errors
    }
    return null
  }
}

function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readStoredSession())

  const login = useCallback((emailInput, passwordInput) => {
    const normalizedEmail = String(emailInput ?? '').trim().toLowerCase()
    const rawPassword = String(passwordInput ?? '')

    if (
      normalizedEmail === DEMO_CREDENTIALS.email.toLowerCase() &&
      rawPassword === DEMO_CREDENTIALS.password
    ) {
      // Store only non-sensitive demo user details — never store passwords or fake tokens.
      const sessionUser = { ...DEMO_USER }
      setUser(sessionUser)
      try {
        window.sessionStorage.setItem(DEMO_AUTH_STORAGE_KEY, JSON.stringify(sessionUser))
      } catch {
        // ignore storage quota errors
      }
      return { success: true, user: sessionUser }
    }

    return {
      success: false,
      error: 'Invalid email or password. Use the fictional demo credentials below.',
    }
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    try {
      window.sessionStorage.removeItem(DEMO_AUTH_STORAGE_KEY)
    } catch {
      // ignore storage errors
    }
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      login,
      logout,
    }),
    [user, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider
