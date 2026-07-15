const API_BASE = 'http://localhost:3000/api'

const TOKEN_KEY = 'notes-auth-token'
const USER_KEY = 'notes-auth-user'

interface JwtPayload {
	exp?: number
}

interface StoredUser {
	id: string
	email: string
	name: string
	age?: number | null
}

export function getToken(): string | null {
	return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string): void {
	localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken(): void {
	localStorage.removeItem(TOKEN_KEY)
}

export function getStoredUser(): StoredUser | null {
	const value = localStorage.getItem(USER_KEY)
	if (!value) return null

	try {
		return JSON.parse(value) as StoredUser
	} catch {
		localStorage.removeItem(USER_KEY)
		return null
	}
}

export function setStoredUser(user: StoredUser): void {
	localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function clearStoredUser(): void {
	localStorage.removeItem(USER_KEY)
}

export function clearAuthStorage(): void {
	clearToken()
	clearStoredUser()
}

function parseJwtPayload(token: string): JwtPayload | null {
	try {
		const [, payload] = token.split('.')
		if (!payload) return null
		return JSON.parse(atob(payload)) as JwtPayload
	} catch {
		return null
	}
}

export function getValidToken(): string | null {
	const token = getToken()
	if (!token) return null

	const payload = parseJwtPayload(token)
	if (!payload?.exp) {
		clearAuthStorage()
		return null
	}

	const nowInSeconds = Math.floor(Date.now() / 1000)
	if (payload.exp <= nowInSeconds) {
		clearAuthStorage()
		return null
	}

	return token
}

export class ApiError extends Error {
	status: number

	constructor(status: number, message: string) {
		super(message)
		this.name = 'ApiError'
		this.status = status
	}
}

interface ApiEnvelope<T> {
	success: boolean
	data: T
}

function isApiEnvelope<T>(body: unknown): body is ApiEnvelope<T> {
	return (
		typeof body === 'object' &&
		body !== null &&
		'data' in body &&
		'success' in body
	)
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
	const token = getValidToken()
	const headers = new Headers(options.headers)

	if (!headers.has('Content-Type') && options.body) {
		headers.set('Content-Type', 'application/json')
	}

	if (token) {
		headers.set('Authorization', `Bearer ${token}`)
	}

	const response = await fetch(`${API_BASE}${path}`, {
		...options,
		headers,
	})

	if (!response.ok) {
		if (response.status === 401) {
			clearAuthStorage()
		}

		let message = response.statusText
		try {
			const body = await response.json()
			message = body.message ?? body.error ?? message
		} catch {
			// ignore parse errors
		}
		throw new ApiError(response.status, message)
	}

	if (response.status === 204) {
		return undefined as T
	}

	const body: unknown = await response.json()

	if (isApiEnvelope<T>(body)) {
		return body.data
	}

	return body as T
}
