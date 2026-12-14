import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

export function Navbar() {
	const { isAuthenticated, user, logout } = useAuth()

	return (
		<nav className='navbar'>
			<div className='navbar-brand'>
				<NavLink to='/'>Notes App</NavLink>
			</div>
			<div className='navbar-links'>
				<NavLink to='/notes' className={({ isActive }) => (isActive ? 'active' : undefined)}>
					Notes
				</NavLink>
				<NavLink to='/users' className={({ isActive }) => (isActive ? 'active' : undefined)}>
					Users
				</NavLink>
			</div>
			<div className='navbar-auth'>
				{isAuthenticated ? (
					<>
						{user && (
							<NavLink to={`/users/${user.id}`} className='navbar-user'>
								{user.name}
							</NavLink>
						)}
						<button type='button' className='btn btn-ghost' onClick={logout}>
							Log out
						</button>
					</>
				) : (
					<NavLink to='/login' className='btn btn-primary'>
						Log in
					</NavLink>
				)}
			</div>
		</nav>
	)
}
