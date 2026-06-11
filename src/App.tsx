import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Navbar } from './components/Navbar'
import { AuthProvider } from './context/AuthProvider'
import { LoginPage } from './pages/LoginPage'
import { NoteDetailPage } from './pages/NoteDetailPage'
import { NotesPage } from './pages/NotesPage'
import { UserDetailPage } from './pages/UserDetailPage'
import { UsersPage } from './pages/UsersPage'

export default function App() {
	return (
		<AuthProvider>
			<BrowserRouter>
				<div className='app'>
					<Navbar />
					<main className='main'>
						<Routes>
							<Route path='/' element={<Navigate to='/notes' replace />} />
							<Route path='/login' element={<LoginPage />} />
							<Route path='/notes' element={<NotesPage />} />
							<Route path='/notes/:id' element={<NoteDetailPage />} />
							<Route path='/users' element={<UsersPage />} />
							<Route path='/users/:id' element={<UserDetailPage />} />
						</Routes>
					</main>
				</div>
			</BrowserRouter>
		</AuthProvider>
	)
}
