import { useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { ApiError } from '../api/client'
import { useAuth } from '../context/useAuth'

export function LoginPage() {
	const { isAuthenticated, login, register } = useAuth()
	const [mode, setMode] = useState<'login' | 'register'>('login')
	const [email, setEmail] = useState('')
	const [password, setPassword] = useState('')
	const [name, setName] = useState('')
	const [age, setAge] = useState('')
	const [error, setError] = useState<string | null>(null)
	const [loading, setLoading] = useState(false)

	if (isAuthenticated) {
		return <Navigate to='/notes' replace />
	}

	async function handleSubmit(e: FormEvent) {
		e.preventDefault()
		setError(null)
		setLoading(true)
		try {
			if (mode === 'login') {
				await login({ email, password })
			} else {
				await register({
					email,
					password,
					name,
					age: age ? Number(age) : undefined,
				})
			}
		} catch (err) {
			setError(err instanceof ApiError ? err.message : 'Something went wrong')
		} finally {
			setLoading(false)
		}
	}

	return (
		<div className='auth-page'>
			<div className='auth-card'>
				<h1>{mode === 'login' ? 'Log in' : 'Create account'}</h1>
				<form onSubmit={handleSubmit} className='form'>
					{mode === 'register' && (
						<>
							<label>
								Name
								<input
									type='text'
									value={name}
									onChange={e => setName(e.target.value)}
									required
								/>
							</label>
							<label>
								Age (optional)
								<input
									type='number'
									min={0}
									value={age}
									onChange={e => setAge(e.target.value)}
								/>
							</label>
						</>
					)}
					<label>
						Email
						<input type='email' value={email} onChange={e => setEmail(e.target.value)} required />
					</label>
					<label>
						Password
						<input
							type='password'
							value={password}
							onChange={e => setPassword(e.target.value)}
							required
							minLength={4}
						/>
					</label>
					{error && <p className='error'>{error}</p>}
					<button type='submit' className='btn btn-primary' disabled={loading}>
						{loading ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Register'}
					</button>
				</form>
				<p className='auth-toggle'>
					{mode === 'login' ? (
						<>
							No account?{' '}
							<button type='button' onClick={() => setMode('register')}>
								Register
							</button>
						</>
					) : (
						<>
							Already have an account?{' '}
							<button type='button' onClick={() => setMode('login')}>
								Log in
							</button>
						</>
					)}
				</p>
				<Link to='/notes' className='auth-skip'>
					Continue without logging in
				</Link>
			</div>
		</div>
	)
}
