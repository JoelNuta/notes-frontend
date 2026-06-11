const API_BASE = 'http://localhost:3000/api'

const TOKEN_KEY = 'notes-auth-token'

export function getToken(): string | null {
	return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string): void {
	localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken(): void {
	localStorage.removeItem(TOKEN_KEY)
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
	const token = getToken()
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
