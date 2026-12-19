import {
  localDemoLogin,
  localRegister,
  localLogin,
  localSendOtp,
  localVerifyOtp,
  localGetHabits,
  localCreateHabit,
  localCompleteHabit,
  localUpdateHabit,
  localDeleteHabit,
} from './localEngine'

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/$/, '')

const getToken = () => (typeof window !== 'undefined' ? localStorage.getItem('token') : null)

const getHeaders = () => {
  const token = getToken()
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }
}

export function shouldUseLocalEngine() {
  if (API_BASE) return false
  if (process.env.NEXT_PUBLIC_STATIC_APP === 'true') return true
  if (typeof window !== 'undefined') {
    if (window.Capacitor?.isNativePlatform?.()) return true
    const token = localStorage.getItem('token')
    if (token && token.endsWith('.local')) return true
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return true
  }
  return false
}

export function clearSessionStorage() {
  if (typeof window === 'undefined') return
  const sessionKeys = [
    'token',
    'name',
    'provider',
    'userType',
    'dob',
    'age',
    'height',
    'weight',
    'profileImage',
    'joinedDate',
    'phone',
  ]
  sessionKeys.forEach((key) => localStorage.removeItem(key))
}

async function handleResponse(res, fallbackMessage) {
  let data = null
  try {
    data = await res.json()
  } catch {
    data = null
  }

  if (!res.ok) {
    if (res.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('token')
    }
    const err = new Error(data?.message || data?.error || fallbackMessage)
    err.status = res.status
    throw err
  }
  return data
}

function apiUrl(path) {
  return `${API_BASE}${path}`
}

export const demoLogin = async (options = {}) => {
  if (shouldUseLocalEngine()) return localDemoLogin(options)
  try {
    const res = await fetch(apiUrl('/api/auth/demo'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(options),
    })
    return await handleResponse(res, 'Failed to start demo session')
  } catch (err) {
    if (!API_BASE && err instanceof TypeError) {
      return localDemoLogin(options)
    }
    throw err
  }
}

export const loginUser = async (credentials) => {
  if (shouldUseLocalEngine()) return localLogin(credentials)
  const res = await fetch(apiUrl('/api/auth/login'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  })
  return handleResponse(res, 'Authentication failed')
}

export const registerUser = async (payload) => {
  if (shouldUseLocalEngine()) return localRegister(payload)
  const res = await fetch(apiUrl('/api/auth/register'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return handleResponse(res, 'Registration failed')
}

export const sendOtp = async (email) => {
  if (shouldUseLocalEngine()) return localSendOtp({ email })
  const res = await fetch(apiUrl('/api/auth/send-otp'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  })
  return handleResponse(res, 'Failed to send OTP')
}

export const verifyOtp = async (email, otp) => {
  if (shouldUseLocalEngine()) return localVerifyOtp({ email, otp })
  const res = await fetch(apiUrl('/api/auth/verify-otp'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, otp }),
  })
  return handleResponse(res, 'Verification failed')
}

export const getHabits = async (isFamily = false) => {
  if (shouldUseLocalEngine()) return localGetHabits(isFamily)
  const res = await fetch(apiUrl(`/api/habits?family=${isFamily}`), {
    headers: getHeaders(),
  })
  return handleResponse(res, 'Failed to fetch habits')
}

export const createHabit = async (habitData) => {
  if (shouldUseLocalEngine()) return localCreateHabit(habitData)
  const res = await fetch(apiUrl('/api/habits'), {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(habitData),
  })
  return handleResponse(res, 'Failed to create habit')
}

export const completeHabit = async (id) => {
  if (shouldUseLocalEngine()) return localCompleteHabit(id)
  const res = await fetch(apiUrl(`/api/habits/${id}/complete`), {
    method: 'PATCH',
    headers: getHeaders(),
    body: JSON.stringify({}),
  })
  return handleResponse(res, 'Failed to complete habit')
}

export const deleteHabit = async (id) => {
  if (shouldUseLocalEngine()) return localDeleteHabit(id)
  const res = await fetch(apiUrl(`/api/habits/${id}`), {
    method: 'DELETE',
    headers: getHeaders(),
  })
  return handleResponse(res, 'Failed to delete habit')
}

export const updateHabit = async (id, habitData) => {
  if (shouldUseLocalEngine()) return localUpdateHabit(id, habitData)
  const res = await fetch(apiUrl(`/api/habits/${id}`), {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(habitData),
  })
  return handleResponse(res, 'Failed to update habit')
}
