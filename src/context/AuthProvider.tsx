import { useCallback, useMemo, useState, type ReactNode } from 'react'
import * as authApi from '../api/auth'
import { clearAuthStorage, getStoredUser, getValidToken, setStoredUser } from '../api/client'
import type { LoginCredentials, RegisterCredentials, User } from '../api/types'
import { AuthContext } from './auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
	const [token, setToken] = useState<string | null>(() => getValidToken())
	const [user, setUser] = useState<User | null>(() => {
		return token ? ((getStoredUser() as User | null) ?? null) : null
	})

	const login = useCallback(async (credentials: LoginCredentials) => {
		const data = await authApi.login(credentials)
		setToken(getValidToken())
		if (data.user) {
			setStoredUser(data.user)
		}
		setUser(data.user ?? null)
	}, [])

	const register = useCallback(async (credentials: RegisterCredentials) => {
		const data = await authApi.register(credentials)
		setToken(getValidToken())
		if (data.user) {
			setStoredUser(data.user)
		}
		setUser(data.user ?? null)
	}, [])

	const logout = useCallback(() => {
		clearAuthStorage()
		setToken(null)
		setUser(null)
	}, [])

	const value = useMemo(
		() => ({
			user,
			isAuthenticated: !!token,
			login,
			register,
			logout,
		}),
		[user, token, login, register, logout]
	)

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
