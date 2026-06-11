// import { useEffect, useState, type FormEvent } from 'react'
// import './App.css'

// const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api'
// const TOKEN_STORAGE_KEY = 'notes-frontend-token'
// const USER_STORAGE_KEY = 'notes-frontend-user'

// type User = {
// 	id: string
// 	email: string
// 	name: string
// 	age: number | null
// 	createdAt?: string
// 	updatedAt?: string
// }

// type Note = {
// 	id: string
// 	title: string
// 	content: string | null
// 	published: boolean
// 	authorId: string
// 	createdAt: string
// 	updatedAt: string
// }

// type AuthMode = 'login' | 'register'

// type AuthFormState = {
// 	email: string
// 	password: string
// 	name: string
// 	age: string
// }

// type NoteFormState = {
// 	title: string
// 	content: string
// 	published: boolean
// }

// type ApiErrorPayload = {
// 	message?: string
// 	error?: string
// 	errors?: Array<{ message?: string }>
// }

// const emptyAuthForm: AuthFormState = {
// 	email: '',
// 	password: '',
// 	name: '',
// 	age: '',
// }

// const emptyNoteForm: NoteFormState = {
// 	title: '',
// 	content: '',
// 	published: false,
// }

// const getStoredUser = (): User | null => {
// 	const value = window.localStorage.getItem(USER_STORAGE_KEY)
// 	if (!value) return null

// 	try {
// 		return JSON.parse(value) as User
// 	} catch {
// 		window.localStorage.removeItem(USER_STORAGE_KEY)
// 		return null
// 	}
// }

// const getStoredToken = (): string => window.localStorage.getItem(TOKEN_STORAGE_KEY) ?? ''

// const getErrorMessage = (payload: ApiErrorPayload | null, fallback: string): string => {
// 	if (!payload) return fallback
// 	if (payload.message) return payload.message
// 	if (payload.error) return payload.error
// 	if (payload.errors?.[0]?.message) return payload.errors[0].message
// 	return fallback
// }

// async function request<T>(path: string, init?: RequestInit): Promise<T> {
// 	const response = await fetch(`${API_BASE_URL}${path}`, {
// 		headers: {
// 			'Content-Type': 'application/json',
// 			...(init?.headers ?? {}),
// 		},
// 		...init,
// 	})

// 	if (!response.ok) {
// 		let payload: ApiErrorPayload | null = null

// 		try {
// 			payload = (await response.json()) as ApiErrorPayload
// 		} catch {
// 			payload = null
// 		}

// 		throw new Error(getErrorMessage(payload, 'Request failed'))
// 	}

// 	if (response.status === 204) {
// 		return undefined as T
// 	}

// 	return (await response.json()) as T
// }

// function App() {
// 	const [authMode, setAuthMode] = useState<AuthMode>('login')
// 	const [token, setToken] = useState<string>(() => getStoredToken())
// 	const [currentUser, setCurrentUser] = useState<User | null>(() => getStoredUser())
// 	const [notes, setNotes] = useState<Note[]>([])
// 	const [authForm, setAuthForm] = useState<AuthFormState>(emptyAuthForm)
// 	const [noteForm, setNoteForm] = useState<NoteFormState>(emptyNoteForm)
// 	const [editingId, setEditingId] = useState<string | null>(null)
// 	const [loadingNotes, setLoadingNotes] = useState(false)
// 	const [authSubmitting, setAuthSubmitting] = useState(false)
// 	const [noteSubmitting, setNoteSubmitting] = useState(false)
// 	const [pageError, setPageError] = useState('')
// 	const [authError, setAuthError] = useState('')
// 	const [noteError, setNoteError] = useState('')
// 	const [statusMessage, setStatusMessage] = useState('')

// 	useEffect(() => {
// 		void loadNotes()
// 	}, [])

// 	useEffect(() => {
// 		if (token) {
// 			window.localStorage.setItem(TOKEN_STORAGE_KEY, token)
// 		} else {
// 			window.localStorage.removeItem(TOKEN_STORAGE_KEY)
// 		}
// 	}, [token])

// 	useEffect(() => {
// 		if (currentUser) {
// 			window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(currentUser))
// 		} else {
// 			window.localStorage.removeItem(USER_STORAGE_KEY)
// 		}
// 	}, [currentUser])

// 	const isAuthenticated = Boolean(token && currentUser)
// 	const myNotes = currentUser ? notes.filter(note => note.authorId === currentUser.id) : []
// 	const noteCountLabel = isAuthenticated ? `${myNotes.length} of ${notes.length}` : `${notes.length}`

// 	async function loadNotes() {
// 		setLoadingNotes(true)
// 		setPageError('')

// 		try {
// 			const response = await request<{ success: boolean; data: Note[] }>('/notes')
// 			setNotes(response.data)
// 		} catch (error) {
// 			setPageError(error instanceof Error ? error.message : 'Failed to load notes')
// 		} finally {
// 			setLoadingNotes(false)
// 		}
// 	}

// 	function resetNoteForm() {
// 		setNoteForm(emptyNoteForm)
// 		setEditingId(null)
// 		setNoteError('')
// 	}

// 	function logout() {
// 		setToken('')
// 		setCurrentUser(null)
// 		resetNoteForm()
// 		setStatusMessage('Session cleared.')
// 	}

// 	async function handleAuthSubmit(event: FormEvent<HTMLFormElement>) {
// 		event.preventDefault()
// 		setAuthSubmitting(true)
// 		setAuthError('')
// 		setStatusMessage('')

// 		try {
// 			const path = authMode === 'login' ? '/auth/login' : '/auth/register'
// 			const body =
// 				authMode === 'login'
// 					? {
// 							email: authForm.email,
// 							password: authForm.password,
// 						}
// 					: {
// 							email: authForm.email,
// 							password: authForm.password,
// 							name: authForm.name,
// 							age: authForm.age || null,
// 						}

// 			const response = await request<{ token: string; user: User }>(path, {
// 				method: 'POST',
// 				body: JSON.stringify(body),
// 			})

// 			setToken(response.token)
// 			setCurrentUser(response.user)
// 			setAuthForm(emptyAuthForm)
// 			setStatusMessage(authMode === 'login' ? 'Logged in.' : 'Account created and logged in.')
// 		} catch (error) {
// 			setAuthError(error instanceof Error ? error.message : 'Authentication failed')
// 		} finally {
// 			setAuthSubmitting(false)
// 		}
// 	}

// 	async function handleNoteSubmit(event: FormEvent<HTMLFormElement>) {
// 		event.preventDefault()

// 		if (!currentUser || !token) {
// 			setNoteError('Log in before creating or editing notes.')
// 			return
// 		}

// 		setNoteSubmitting(true)
// 		setNoteError('')
// 		setStatusMessage('')

// 		const payload = {
// 			title: noteForm.title,
// 			content: noteForm.content.trim() ? noteForm.content : null,
// 			published: noteForm.published,
// 		}

// 		try {
// 			if (editingId) {
// 				await request<{ success: boolean; data: Note }>(`/notes/${editingId}`, {
// 					method: 'PATCH',
// 					headers: {
// 						Authorization: `Bearer ${token}`,
// 					},
// 					body: JSON.stringify(payload),
// 				})
// 				setStatusMessage('Note updated.')
// 			} else {
// 				await request<{ success: boolean; data: Note }>('/notes', {
// 					method: 'POST',
// 					headers: {
// 						Authorization: `Bearer ${token}`,
// 					},
// 					body: JSON.stringify({
// 						...payload,
// 						authorId: currentUser.id,
// 					}),
// 				})
// 				setStatusMessage('Note created.')
// 			}

// 			resetNoteForm()
// 			await loadNotes()
// 		} catch (error) {
// 			setNoteError(error instanceof Error ? error.message : 'Failed to save note')
// 		} finally {
// 			setNoteSubmitting(false)
// 		}
// 	}

// 	function startEditing(note: Note) {
// 		if (!currentUser || note.authorId !== currentUser.id) return

// 		setEditingId(note.id)
// 		setNoteForm({
// 			title: note.title,
// 			content: note.content ?? '',
// 			published: note.published,
// 		})
// 		setNoteError('')
// 		setStatusMessage('')
// 	}

// 	async function handleDelete(noteId: string) {
// 		if (!token || !currentUser) return

// 		setNoteError('')
// 		setStatusMessage('')

// 		try {
// 			await request<{ success: boolean; message: string }>(`/notes/${noteId}`, {
// 				method: 'DELETE',
// 				headers: {
// 					Authorization: `Bearer ${token}`,
// 				},
// 			})

// 			if (editingId === noteId) {
// 				resetNoteForm()
// 			}

// 			setStatusMessage('Note deleted.')
// 			await loadNotes()
// 		} catch (error) {
// 			setNoteError(error instanceof Error ? error.message : 'Failed to delete note')
// 		}
// 	}

// 	return (
// 		<div className="app-shell">
// 			<section className="hero-panel">
// 				<p className="eyebrow">Notes Frontend</p>
// 				<h1>Use the `notes-api` from a real client.</h1>
// 				<p className="hero-copy">
// 					Register or log in, then create, edit, publish, and delete notes against the existing Express
// 					API.
// 				</p>

// 				<div className="hero-metrics">
// 					<div>
// 						<span>API</span>
// 						<strong>{API_BASE_URL}</strong>
// 					</div>
// 					<div>
// 						<span>Visible notes</span>
// 						<strong>{loadingNotes ? 'Loading...' : noteCountLabel}</strong>
// 					</div>
// 				</div>

// 				{statusMessage ? <p className="feedback success">{statusMessage}</p> : null}
// 				{pageError ? <p className="feedback error">{pageError}</p> : null}
// 			</section>

// 			<section className="workspace">
// 				<div className="card auth-card">
// 					<div className="card-header">
// 						<div>
// 							<p className="section-kicker">Authentication</p>
// 							<h2>{isAuthenticated ? 'Current session' : authMode === 'login' ? 'Log in' : 'Register'}</h2>
// 						</div>
// 						{isAuthenticated ? (
// 							<button className="ghost-button" type="button" onClick={logout}>
// 								Log out
// 							</button>
// 						) : null}
// 					</div>

// 					{isAuthenticated && currentUser ? (
// 						<div className="session-panel">
// 							<p>
// 								<strong>{currentUser.name}</strong>
// 							</p>
// 							<p>{currentUser.email}</p>
// 							<p>User id: {currentUser.id}</p>
// 						</div>
// 					) : (
// 						<form className="stack" onSubmit={handleAuthSubmit}>
// 							<div className="mode-switch">
// 								<button
// 									className={authMode === 'login' ? 'active' : ''}
// 									type="button"
// 									onClick={() => setAuthMode('login')}
// 								>
// 									Log in
// 								</button>
// 								<button
// 									className={authMode === 'register' ? 'active' : ''}
// 									type="button"
// 									onClick={() => setAuthMode('register')}
// 								>
// 									Register
// 								</button>
// 							</div>

// 							<label>
// 								<span>Email</span>
// 								<input
// 									required
// 									type="email"
// 									value={authForm.email}
// 									onChange={event => setAuthForm(current => ({ ...current, email: event.target.value }))}
// 								/>
// 							</label>

// 							{authMode === 'register' ? (
// 								<label>
// 									<span>Name</span>
// 									<input
// 										required
// 										type="text"
// 										value={authForm.name}
// 										onChange={event => setAuthForm(current => ({ ...current, name: event.target.value }))}
// 									/>
// 								</label>
// 							) : null}

// 							<label>
// 								<span>Password</span>
// 								<input
// 									required
// 									type="password"
// 									value={authForm.password}
// 									onChange={event =>
// 										setAuthForm(current => ({ ...current, password: event.target.value }))
// 									}
// 								/>
// 							</label>

// 							{authMode === 'register' ? (
// 								<label>
// 									<span>Age</span>
// 									<input
// 										min="18"
// 										max="120"
// 										type="number"
// 										value={authForm.age}
// 										onChange={event => setAuthForm(current => ({ ...current, age: event.target.value }))}
// 									/>
// 								</label>
// 							) : null}

// 							{authError ? <p className="feedback error">{authError}</p> : null}

// 							<button className="primary-button" disabled={authSubmitting} type="submit">
// 								{authSubmitting ? 'Submitting...' : authMode === 'login' ? 'Log in' : 'Create account'}
// 							</button>
// 						</form>
// 					)}
// 				</div>

// 				<div className="card editor-card">
// 					<div className="card-header">
// 						<div>
// 							<p className="section-kicker">Note editor</p>
// 							<h2>{editingId ? 'Edit note' : 'Create note'}</h2>
// 						</div>
// 						{editingId ? (
// 							<button className="ghost-button" type="button" onClick={resetNoteForm}>
// 								Cancel edit
// 							</button>
// 						) : null}
// 					</div>

// 					<form className="stack" onSubmit={handleNoteSubmit}>
// 						<label>
// 							<span>Title</span>
// 							<input
// 								required
// 								maxLength={20}
// 								type="text"
// 								value={noteForm.title}
// 								onChange={event => setNoteForm(current => ({ ...current, title: event.target.value }))}
// 							/>
// 						</label>

// 						<label>
// 							<span>Content</span>
// 							<textarea
// 								maxLength={100}
// 								rows={5}
// 								value={noteForm.content}
// 								onChange={event => setNoteForm(current => ({ ...current, content: event.target.value }))}
// 							/>
// 						</label>

// 						<label className="checkbox-row">
// 							<input
// 								type="checkbox"
// 								checked={noteForm.published}
// 								onChange={event =>
// 									setNoteForm(current => ({ ...current, published: event.target.checked }))
// 								}
// 							/>
// 							<span>Published</span>
// 						</label>

// 						{noteError ? <p className="feedback error">{noteError}</p> : null}

// 						<button className="primary-button" disabled={noteSubmitting || !isAuthenticated} type="submit">
// 							{noteSubmitting ? 'Saving...' : editingId ? 'Save changes' : 'Create note'}
// 						</button>
// 					</form>
// 				</div>

// 				<div className="card notes-card">
// 					<div className="card-header">
// 						<div>
// 							<p className="section-kicker">Notes</p>
// 							<h2>All notes</h2>
// 						</div>
// 						<button className="ghost-button" type="button" onClick={() => void loadNotes()}>
// 							Refresh
// 						</button>
// 					</div>

// 					<div className="notes-grid">
// 						{loadingNotes ? <p className="empty-state">Loading notes...</p> : null}
// 						{!loadingNotes && notes.length === 0 ? (
// 							<p className="empty-state">No notes yet. Create one after logging in.</p>
// 						) : null}
// 						{notes.map(note => {
// 							const isOwner = currentUser?.id === note.authorId

// 							return (
// 								<article className="note-card" key={note.id}>
// 									<div className="note-topline">
// 										<span className={note.published ? 'status published' : 'status draft'}>
// 											{note.published ? 'Published' : 'Draft'}
// 										</span>
// 										{isOwner ? <span className="owner-badge">Your note</span> : null}
// 									</div>

// 									<h3>{note.title}</h3>
// 									<p>{note.content || 'No content provided.'}</p>

// 									<dl className="note-meta">
// 										<div>
// 											<dt>Author</dt>
// 											<dd>{note.authorId}</dd>
// 										</div>
// 										<div>
// 											<dt>Updated</dt>
// 											<dd>{new Date(note.updatedAt).toLocaleString()}</dd>
// 										</div>
// 									</dl>

// 									{isOwner ? (
// 										<div className="note-actions">
// 											<button className="ghost-button" type="button" onClick={() => startEditing(note)}>
// 												Edit
// 											</button>
// 											<button className="danger-button" type="button" onClick={() => void handleDelete(note.id)}>
// 												Delete
// 											</button>
// 										</div>
// 									) : null}
// 								</article>
// 							)
// 						})}
// 					</div>
// 				</div>
// 			</section>
// 		</div>
// 	)
// }

// export default App
