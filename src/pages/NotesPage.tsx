import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ApiError } from '../api/client'
import * as notesApi from '../api/notes'
import type { Note } from '../api/types'
import { useAuth } from '../context/useAuth'

export function NotesPage() {
	const { isAuthenticated, user } = useAuth()
	const [notes, setNotes] = useState<Note[] | null>(null)
	const [error, setError] = useState<string | null>(null)
	const [showForm, setShowForm] = useState(false)
	const [title, setTitle] = useState('')
	const [content, setContent] = useState('')
	const [published, setPublished] = useState(false)
	const [submitting, setSubmitting] = useState(false)

	useEffect(() => {
		let cancelled = false

		notesApi
			.getNotes()
			.then(data => {
				if (!cancelled) setNotes(data)
			})
			.catch(err => {
				if (!cancelled) {
					setError(err instanceof ApiError ? err.message : 'Failed to load notes')
				}
			})

		return () => {
			cancelled = true
		}
	}, [])

	async function reloadNotes() {
		try {
			const data = await notesApi.getNotes()
			setNotes(data)
			setError(null)
		} catch (err) {
			setError(err instanceof ApiError ? err.message : 'Failed to load notes')
		}
	}

	async function handleCreate(e: FormEvent) {
		e.preventDefault()
		setSubmitting(true)
		setError(null)
		try {
			await notesApi.createNote({ title, content, published })
			setTitle('')
			setContent('')
			setPublished(false)
			setShowForm(false)
			await reloadNotes()
		} catch (err) {
			setError(err instanceof ApiError ? err.message : 'Failed to create note')
		} finally {
			setSubmitting(false)
		}
	}

	async function handleDelete(id: string) {
		if (!confirm('Delete this note?')) return
		try {
			await notesApi.deleteNote(id)
			await reloadNotes()
		} catch (err) {
			setError(err instanceof ApiError ? err.message : 'Failed to delete note')
		}
	}

	const loading = notes === null && error === null

	return (
		<div className='page'>
			<header className='page-header'>
				<h1>Notes</h1>
				{isAuthenticated && (
					<button type='button' className='btn btn-primary' onClick={() => setShowForm(v => !v)}>
						{showForm ? 'Cancel' : 'New note'}
					</button>
				)}
			</header>

			{error && <p className='error banner'>{error}</p>}

			{showForm && (
				<form onSubmit={handleCreate} className='card form'>
					<h2>Create note</h2>
					<label>
						Title
						<input type='text' value={title} onChange={e => setTitle(e.target.value)} required />
					</label>
					<label>
						Content
						<textarea value={content} onChange={e => setContent(e.target.value)} rows={4} />
					</label>
					<label className='checkbox'>
						<input
							type='checkbox'
							checked={published}
							onChange={e => setPublished(e.target.checked)}
						/>
						Published
					</label>
					<button type='submit' className='btn btn-primary' disabled={submitting}>
						{submitting ? 'Saving…' : 'Create'}
					</button>
				</form>
			)}

			{loading ? (
				<p className='muted'>Loading notes…</p>
			) : !notes || notes.length === 0 ? (
				<p className='muted'>No notes yet.</p>
			) : (
				<ul className='card-list'>
					{notes.map(note => (
						<li key={note.id} className='card'>
							<div className='card-body'>
								<Link to={`/notes/${note.id}`} className='card-title'>
									{note.title}
								</Link>
								{note.content && <p className='card-excerpt'>{note.content}</p>}
								<div className='card-meta'>
									<span
										className={`badge ${note.published ? 'badge-success' : 'badge-muted'}`}
									>
										{note.published ? 'Published' : 'Draft'}
									</span>
									{note.author && <span>by {note.author.name}</span>}
								</div>
							</div>
							{isAuthenticated && user?.id === note.authorId && (
								<button
									type='button'
									className='btn btn-danger btn-sm'
									onClick={() => handleDelete(note.id)}
								>
									Delete
								</button>
							)}
						</li>
					))}
				</ul>
			)}
		</div>
	)
}
