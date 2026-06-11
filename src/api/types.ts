export interface User {
  id: string
  email: string
  name: string
  age?: number | null
  createdAt: string
  updatedAt: string
}

export interface Note {
  id: string
  title: string
  content?: string | null
  published: boolean
  createdAt: string
  updatedAt: string
  authorId: string
  author?: User
}

export interface AuthResponse {
  token: string
  user?: User
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterCredentials {
  email: string
  password: string
  name: string
  age?: number
}

export interface CreateNoteInput {
  title: string
  content?: string
  published?: boolean
}

export interface UpdateNoteInput {
  title?: string
  content?: string
  published?: boolean
}

export interface UpdateUserInput {
  email?: string
  name?: string
  age?: number | null
  password?: string
}
