// Update this URL to your deployed auth-worker URL
const AUTH_API_URL = process.env.NEXT_PUBLIC_AUTH_API_URL || 'https://auth-worker.aadhi18082003.workers.dev'

export interface SignupData {
  name: string
  email: string
  password: string
  phone?: string
  address?: string
}

export interface LoginData {
  email: string
  password: string
}

export interface User {
  id: number
  name: string
  email: string
  phone?: string
  address?: string
}

export interface AuthResponse {
  message: string
  token?: string
  user?: User
  error?: string
}

export async function signup(data: SignupData): Promise<AuthResponse> {
  const response = await fetch(`${AUTH_API_URL}/signup`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })

  const result = await response.json()
  
  if (!response.ok) {
    throw new Error(result.error || 'Signup failed')
  }

  return result
}

export async function login(data: LoginData): Promise<AuthResponse> {
  const response = await fetch(`${AUTH_API_URL}/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })

  const result = await response.json()
  
  if (!response.ok) {
    throw new Error(result.error || 'Login failed')
  }

  return result
}

export async function getProfile(token: string): Promise<{ message: string; user: User }> {
  const response = await fetch(`${AUTH_API_URL}/profile`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  })

  const result = await response.json()
  
  if (!response.ok) {
    throw new Error(result.error || 'Failed to fetch profile')
  }

  return result
}

