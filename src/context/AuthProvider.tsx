import { useCallback, useMemo, useState, type ReactNode } from 'react'
import * as authApi from '../api/auth'
import { clearToken, getToken } from '../api/client'
import type { LoginCredentials, RegisterCredentials, User } from '../api/types'
import { AuthContext } from './auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
	const [user, setUser] = useState<User | null>(() => {
		const token = getToken()
		if (!token) return null
		try {
			const payload = JSON.parse(atob(token.split('.')[1]!))
			return payload.user ?? null
		} catch {
			return null
		}
	})

	const login = useCallback(async (credentials: LoginCredentials) => {
		const data = await authApi.login(credentials)
		setUser(data.user ?? null)
	}, [])

	const register = useCallback(async (credentials: RegisterCredentials) => {
		const data = await authApi.register(credentials)
		setUser(data.user ?? null)
	}, [])

	const logout = useCallback(() => {
		clearToken()
		setUser(null)
	}, [])

	const value = useMemo(
		() => ({
			user,
			isAuthenticated: !!getToken(),
			login,
			register,
			logout,
		}),
		[user, login, register, logout]
	)

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
