import { createContext } from 'react'
import type { LoginCredentials, RegisterCredentials, User } from '../api/types'

export interface AuthContextValue {
	user: User | null
	isAuthenticated: boolean
	login: (credentials: LoginCredentials) => Promise<void>
	register: (credentials: RegisterCredentials) => Promise<void>
	logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
