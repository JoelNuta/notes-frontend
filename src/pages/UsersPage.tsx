import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { ApiError } from '../api/client'
import * as usersApi from '../api/users'
import type { User } from '../api/types'
import { useAuth } from '../context/useAuth'

export function UsersPage() {
	const { isAuthenticated } = useAuth()
	const [users, setUsers] = useState<User[] | null>(null)
	const [error, setError] = useState<string | null>(null)

	useEffect(() => {
		if (!isAuthenticated) return

		let cancelled = false

		usersApi
			.getUsers()
			.then(data => {
				if (!cancelled) setUsers(data)
			})
			.catch(err => {
				if (!cancelled) {
					setError(err instanceof ApiError ? err.message : 'Failed to load users')
				}
			})

		return () => {
			cancelled = true
		}
	}, [isAuthenticated])

	if (!isAuthenticated) {
		return <Navigate to='/login' replace />
	}

	const loading = users === null && error === null

	return (
		<div className='page'>
			<header className='page-header'>
				<h1>Users</h1>
			</header>

			{error && <p className='error banner'>{error}</p>}

			{loading ? (
				<p className='muted'>Loading users…</p>
			) : !users || users.length === 0 ? (
				<p className='muted'>No users found.</p>
			) : (
				<ul className='card-list'>
					{users.map(user => (
						<li key={user.id} className='card'>
							<div className='card-body'>
								<Link to={`/users/${user.id}`} className='card-title'>
									{user.name}
								</Link>
								<p className='card-excerpt'>{user.email}</p>
								<div className='card-meta'>
									{user.age != null && <span>Age {user.age}</span>}
									<span>Joined {new Date(user.createdAt).toLocaleDateString()}</span>
								</div>
							</div>
						</li>
					))}
				</ul>
			)}
		</div>
	)
}
