import { apiFetch } from './client'
import type { Note, UpdateUserInput, User } from './types'

export function getUsers(): Promise<User[]> {
	return apiFetch<User[]>('/users')
}

export function getUser(id: string): Promise<User> {
	return apiFetch<User>(`/users/${id}`)
}

export function getUserNotes(id: string): Promise<Note[]> {
	return apiFetch<Note[]>(`/users/${id}/notes`)
}

export function updateUser(id: string, input: UpdateUserInput): Promise<User> {
	return apiFetch<User>(`/users/${id}`, {
		method: 'PATCH',
		body: JSON.stringify(input),
	})
}

export function deleteUser(id: string): Promise<void> {
	return apiFetch<void>(`/users/${id}`, { method: 'DELETE' })
}
