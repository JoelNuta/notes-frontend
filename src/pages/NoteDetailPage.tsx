import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ApiError } from '../api/client'
import * as notesApi from '../api/notes'
import type { Note } from '../api/types'
import { useAuth } from '../context/useAuth'

export function NoteDetailPage() {
	const { id } = useParams<{ id: string }>()
	const navigate = useNavigate()
	const { isAuthenticated, user } = useAuth()
	const [note, setNote] = useState<Note | null>(null)
	const [fetchKey, setFetchKey] = useState<string | null>(null)
	const [error, setError] = useState<string | null>(null)
	const [editing, setEditing] = useState(false)
	const [title, setTitle] = useState('')
	const [content, setContent] = useState('')
	const [published, setPublished] = useState(false)
	const [submitting, setSubmitting] = useState(false)

	useEffect(() => {
		if (!id) return

		let cancelled = false

		notesApi
			.getNote(id)
			.then(data => {
				if (!cancelled) {
					setNote(data)
					setFetchKey(id)
					setTitle(data.title)
					setContent(data.content ?? '')
					setPublished(data.published)
				}
			})
			.catch(err => {
				if (!cancelled) {
					setError(err instanceof ApiError ? err.message : 'Failed to load note')
					setFetchKey(id)
				}
			})

		return () => {
			cancelled = true
		}
	}, [id])

	async function handleUpdate(e: FormEvent) {
		e.preventDefault()
		if (!id) return
		setSubmitting(true)
		setError(null)
		try {
			const updated = await notesApi.updateNote(id, {
				title,
				content,
				published,
			})
			setNote(updated)
			setEditing(false)
		} catch (err) {
			setError(err instanceof ApiError ? err.message : 'Failed to update note')
		} finally {
			setSubmitting(false)
		}
	}

	async function handleDelete() {
		if (!id || !confirm('Delete this note?')) return
		try {
			await notesApi.deleteNote(id)
			navigate('/notes')
		} catch (err) {
			setError(err instanceof ApiError ? err.message : 'Failed to delete note')
		}
	}

	const loading = id != null && fetchKey !== id && error === null

	if (loading) return <p className='muted page'>Loading note…</p>
	if (!note) return <p className='error page'>{error ?? 'Note not found'}</p>

	return (
		<div className='page'>
			<Link to='/notes' className='back-link'>
				← Back to notes
			</Link>

			{error && <p className='error banner'>{error}</p>}

			{editing ? (
				<form onSubmit={handleUpdate} className='card form'>
					<h1>Edit note</h1>
					<label>
						Title
						<input type='text' value={title} onChange={e => setTitle(e.target.value)} required />
					</label>
					<label>
						Content
						<textarea value={content} onChange={e => setContent(e.target.value)} rows={6} />
					</label>
					<label className='checkbox'>
						<input
							type='checkbox'
							checked={published}
							onChange={e => setPublished(e.target.checked)}
						/>
						Published
					</label>
					<div className='form-actions'>
						<button type='submit' className='btn btn-primary' disabled={submitting}>
							{submitting ? 'Saving…' : 'Save'}
						</button>
						<button type='button' className='btn btn-ghost' onClick={() => setEditing(false)}>
							Cancel
						</button>
					</div>
				</form>
			) : (
				<article className='card detail'>
					<header className='detail-header'>
						<h1>{note.title}</h1>
						<div className='detail-actions'>
							{isAuthenticated && user?.id === note.authorId && (
								<>
									<button
										type='button'
										className='btn btn-ghost'
										onClick={() => setEditing(true)}
									>
										Edit
									</button>
									<button type='button' className='btn btn-danger' onClick={handleDelete}>
										Delete
									</button>
								</>
							)}
						</div>
					</header>
					<div className='card-meta'>
						<span className={`badge ${note.published ? 'badge-success' : 'badge-muted'}`}>
							{note.published ? 'Published' : 'Draft'}
						</span>
						{note.author && <span>by {note.author.name}</span>}
						<span>{new Date(note.createdAt).toLocaleString()}</span>
					</div>
					{note.content && <div className='detail-content'>{note.content}</div>}
				</article>
			)}
		</div>
	)
}
