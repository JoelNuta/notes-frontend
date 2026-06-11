import { apiFetch } from './client'
import type { CreateNoteInput, Note, UpdateNoteInput } from './types'

export function getNotes(): Promise<Note[]> {
	return apiFetch<Note[]>('/notes')
}

export function getNote(id: string): Promise<Note> {
	return apiFetch<Note>(`/notes/${id}`)
}

export function createNote(input: CreateNoteInput): Promise<Note> {
	return apiFetch<Note>('/notes', {
		method: 'POST',
		body: JSON.stringify(input),
	})
}

export function updateNote(id: string, input: UpdateNoteInput): Promise<Note> {
	return apiFetch<Note>(`/notes/${id}`, {
		method: 'PATCH',
		body: JSON.stringify(input),
	})
}

export function deleteNote(id: string): Promise<void> {
	return apiFetch<void>(`/notes/${id}`, { method: 'DELETE' })
}
