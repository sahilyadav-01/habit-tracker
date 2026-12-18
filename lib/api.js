const getToken = () => (typeof window !== 'undefined' ? localStorage.getItem('token') : null)

const getHeaders = () => {
  const token = getToken()
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }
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

export const demoLogin = async (options = {}) => {
  const res = await fetch('/api/auth/demo', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(options),
  })
  return handleResponse(res, 'Failed to start demo session')
}

export const getHabits = async (isFamily = false) => {
  const res = await fetch(`/api/habits?family=${isFamily}`, {
    headers: getHeaders(),
  })
  return handleResponse(res, 'Failed to fetch habits')
}

export const createHabit = async (habitData) => {
  const res = await fetch('/api/habits', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(habitData),
  })
  return handleResponse(res, 'Failed to create habit')
}

export const completeHabit = async (id) => {
  const res = await fetch(`/api/habits/${id}/complete`, {
    method: 'PATCH',
    headers: getHeaders(),
    body: JSON.stringify({}),
  })
  return handleResponse(res, 'Failed to complete habit')
}

export const deleteHabit = async (id) => {
  const res = await fetch(`/api/habits/${id}`, {
    method: 'DELETE',
    headers: getHeaders(),
  })
  return handleResponse(res, 'Failed to delete habit')
}

export const updateHabit = async (id, habitData) => {
  const res = await fetch(`/api/habits/${id}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(habitData),
  })
  return handleResponse(res, 'Failed to update habit')
}
