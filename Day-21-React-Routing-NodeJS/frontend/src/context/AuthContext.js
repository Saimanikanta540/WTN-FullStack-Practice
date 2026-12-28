import { createContext } from 'react'

// Fictional demonstration credentials (frontend learning demo only — NOT production auth)
export const DEMO_AUTH_STORAGE_KEY = 'wtn_day20_demo_user'

export const DEMO_CREDENTIALS = {
  email: 'student@example.com',
  password: 'Student@123',
}

export const DEMO_USER = {
  id: 1,
  name: 'Demo Student',
  email: 'student@example.com',
  role: 'STUDENT',
}

export const AuthContext = createContext(null)
