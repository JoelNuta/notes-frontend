import { apiFetch, setToken } from './client'
import type { AuthResponse, LoginCredentials, RegisterCredentials } from './types'

export async function login(credentials: LoginCredentials): Promise<AuthResponse> {
	const data = await apiFetch<AuthResponse>('/auth/login', {
		method: 'POST',
		body: JSON.stringify(credentials),
	})
	setToken(data.token)
	return data
}

export async function register(credentials: RegisterCredentials): Promise<AuthResponse> {
	const data = await apiFetch<AuthResponse>('/auth/register', {
		method: 'POST',
		body: JSON.stringify(credentials),
	})
	setToken(data.token)
	return data
}
