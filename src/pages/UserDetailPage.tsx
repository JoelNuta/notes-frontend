import { useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { ApiError } from '../api/client'
import * as usersApi from '../api/users'
import type { Note, User } from '../api/types'
import { useAuth } from '../context/useAuth'

export function UserDetailPage() {
	const { id } = useParams<{ id: string }>()
	const navigate = useNavigate()
	const { isAuthenticated } = useAuth()
	const [user, setUser] = useState<User | null>(null)
	const [notes, setNotes] = useState<Note[]>([])
	const [fetchKey, setFetchKey] = useState<string | null>(null)
	const [error, setError] = useState<string | null>(null)
	const [editing, setEditing] = useState(false)
	const [name, setName] = useState('')
	const [email, setEmail] = useState('')
	const [age, setAge] = useState('')
	const [submitting, setSubmitting] = useState(false)

	useEffect(() => {
		if (!isAuthenticated || !id) return

		let cancelled = false

		Promise.all([usersApi.getUser(id), usersApi.getUserNotes(id)])
			.then(([userData, notesData]) => {
				if (!cancelled) {
					setUser(userData)
					setNotes(notesData)
					setFetchKey(id)
					setName(userData.name)
					setEmail(userData.email)
					setAge(userData.age != null ? String(userData.age) : '')
				}
			})
			.catch(err => {
				if (!cancelled) {
					setError(err instanceof ApiError ? err.message : 'Failed to load user')
					setFetchKey(id)
				}
			})

		return () => {
			cancelled = true
		}
	}, [isAuthenticated, id])

	async function handleUpdate(e: FormEvent) {
		e.preventDefault()
		if (!id) return
		setSubmitting(true)
		setError(null)
		try {
			const updated = await usersApi.updateUser(id, {
				name,
				email,
				age: age ? Number(age) : null,
			})
			setUser(updated)
			setEditing(false)
		} catch (err) {
			setError(err instanceof ApiError ? err.message : 'Failed to update user')
		} finally {
			setSubmitting(false)
		}
	}

	async function handleDelete() {
		if (!id || !confirm('Delete this user?')) return
		try {
			await usersApi.deleteUser(id)
			navigate('/users')
		} catch (err) {
			setError(err instanceof ApiError ? err.message : 'Failed to delete user')
		}
	}

	if (!isAuthenticated) {
		return <Navigate to='/login' replace />
	}

	const loading = id != null && fetchKey !== id && error === null

	if (loading) return <p className='muted page'>Loading user…</p>
	if (!user) return <p className='error page'>{error ?? 'User not found'}</p>

	return (
		<div className='page'>
			<Link to='/users' className='back-link'>
				← Back to users
			</Link>

			{error && <p className='error banner'>{error}</p>}

			{editing ? (
				<form onSubmit={handleUpdate} className='card form'>
					<h1>Edit user</h1>
					<label>
						Name
						<input type='text' value={name} onChange={e => setName(e.target.value)} required />
					</label>
					<label>
						Email
						<input type='email' value={email} onChange={e => setEmail(e.target.value)} required />
					</label>
					<label>
						Age
						<input type='number' min={0} value={age} onChange={e => setAge(e.target.value)} />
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
						<h1>{user.name}</h1>
						<div className='detail-actions'>
							<button type='button' className='btn btn-ghost' onClick={() => setEditing(true)}>
								Edit
							</button>
							<button type='button' className='btn btn-danger' onClick={handleDelete}>
								Delete
							</button>
						</div>
					</header>
					<div className='card-meta'>
						<span>{user.email}</span>
						{user.age != null && <span>Age {user.age}</span>}
						<span>Joined {new Date(user.createdAt).toLocaleDateString()}</span>
					</div>
				</article>
			)}

			<section className='section'>
				<h2>Notes by {user.name}</h2>
				{notes.length === 0 ? (
					<p className='muted'>No notes yet.</p>
				) : (
					<ul className='card-list'>
						{notes.map(note => (
							<li key={note.id} className='card'>
								<div className='card-body'>
									<Link to={`/notes/${note.id}`} className='card-title'>
										{note.title}
									</Link>
									<div className='card-meta'>
										<span
											className={`badge ${note.published ? 'badge-success' : 'badge-muted'}`}
										>
											{note.published ? 'Published' : 'Draft'}
										</span>
									</div>
								</div>
							</li>
						))}
					</ul>
				)}
			</section>
		</div>
	)
}
