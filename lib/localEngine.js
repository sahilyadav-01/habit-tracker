import {
  formatLocalDate,
  calculateStreak,
  calculateConsistency,
  getWeeklyHistory,
} from './utils'
import {
  validateHabitCreate,
  validateHabitUpdate,
  registerSchema,
  loginSchema,
  sendOtpSchema,
  verifyOtpSchema,
} from './validation'

const DB_KEY = 'habit_tracker_local_db_v1'

function createError(message, status = 400) {
  const err = new Error(message)
  err.status = status
  return err
}

function encodeBase64Url(obj) {
  const json = JSON.stringify(obj)
  const bytes = new TextEncoder().encode(json)
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function decodeBase64Url(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4)
  const binary = atob(padded)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return JSON.parse(new TextDecoder().decode(bytes))
}

function makeLocalToken(payload) {
  const header = encodeBase64Url({ alg: 'none', typ: 'LOCAL' })
  const body = encodeBase64Url({ ...payload, iat: Date.now() })
  return `${header}.${body}.local`
}

function getCurrentLocalUser() {
  if (typeof window === 'undefined') throw createError('Unauthorized', 401)
  const token = localStorage.getItem('token')
  if (!token) throw createError('Unauthorized', 401)
  const parts = token.split('.')
  if (parts.length !== 3) throw createError('Invalid token', 401)
  try {
    const payload = decodeBase64Url(parts[1])
    if (!payload?.userId) throw createError('Invalid token', 401)
    return payload
  } catch {
    throw createError('Invalid token', 401)
  }
}

function createSeedDb() {
  const now = new Date()
  const daysAgo = (n) => {
    const d = new Date(now)
    d.setDate(d.getDate() - n)
    return d
  }
  const dateDaysAgo = (n) => formatLocalDate(daysAgo(n))

  const seedHabits = [
    {
      _id: 'demo_habit_1',
      userId: 'demo_user',
      name: 'Morning Meditation (10 mins)',
      category: 'Mindfulness',
      family: false,
      frequency: 'daily',
      reminderTime: '07:30',
      members: 1,
      memberNames: [],
      createdAt: daysAgo(14).toISOString(),
      updatedAt: now.toISOString(),
      dates: [0, 1, 2, 3, 4, 6, 7, 9].map(dateDaysAgo),
    },
    {
      _id: 'demo_habit_2',
      userId: 'demo_user',
      name: 'Drink 2L Water',
      category: 'Health',
      family: false,
      frequency: 'daily',
      reminderTime: '10:00',
      members: 1,
      memberNames: [],
      createdAt: daysAgo(10).toISOString(),
      updatedAt: now.toISOString(),
      dates: [1, 2, 3, 4, 5].map(dateDaysAgo),
    },
    {
      _id: 'demo_habit_3',
      userId: 'demo_user',
      name: '30-Min Evening Walk',
      category: 'Fitness',
      family: false,
      frequency: 'daily',
      reminderTime: '18:30',
      members: 1,
      memberNames: [],
      createdAt: daysAgo(7).toISOString(),
      updatedAt: now.toISOString(),
      dates: [0, 1, 3, 5].map(dateDaysAgo),
    },
    {
      _id: 'demo_habit_4',
      userId: 'demo_user',
      name: 'Read 20 Pages',
      category: 'Learning',
      family: false,
      frequency: 'daily',
      reminderTime: '21:00',
      members: 1,
      memberNames: [],
      createdAt: daysAgo(12).toISOString(),
      updatedAt: now.toISOString(),
      dates: [1, 2, 4, 7, 8].map(dateDaysAgo),
    },
    {
      _id: 'demo_family_1',
      userId: 'demo_user',
      name: 'Family Dinner Without Screens',
      category: 'Family',
      family: true,
      frequency: 'daily',
      reminderTime: '19:30',
      members: 4,
      memberNames: ['Mom', 'Dad', 'Sahil', 'Riya'],
      createdAt: daysAgo(10).toISOString(),
      updatedAt: now.toISOString(),
      dates: [0, 1, 2, 3, 5, 6].map(dateDaysAgo),
    },
    {
      _id: 'demo_family_2',
      userId: 'demo_user',
      name: 'Weekend Park Run Together',
      category: 'Fitness',
      family: true,
      frequency: 'weekly',
      reminderTime: '08:00',
      members: 3,
      memberNames: ['Dad', 'Sahil', 'Riya'],
      createdAt: daysAgo(14).toISOString(),
      updatedAt: now.toISOString(),
      dates: [1, 8].map(dateDaysAgo),
    },
  ]

  const habits = {}
  const completions = {}
  for (const h of seedHabits) {
    const { dates, ...habitData } = h
    habits[h._id] = habitData
    completions[h._id] = dates
  }

  return { users: {}, habits, completions, nextId: 100 }
}

function readDb() {
  if (typeof window === 'undefined') return createSeedDb()
  try {
    const raw = localStorage.getItem(DB_KEY)
    if (!raw) {
      const seed = createSeedDb()
      localStorage.setItem(DB_KEY, JSON.stringify(seed))
      return seed
    }
    const parsed = JSON.parse(raw)
    return {
      users: parsed.users || {},
      habits: parsed.habits || {},
      completions: parsed.completions || {},
      nextId: parsed.nextId || 100,
    }
  } catch {
    const seed = createSeedDb()
    localStorage.setItem(DB_KEY, JSON.stringify(seed))
    return seed
  }
}

function writeDb(db) {
  if (typeof window === 'undefined') return
  localStorage.setItem(DB_KEY, JSON.stringify(db))
}

function enrichHabit(habitObj, completions = []) {
  const todayStr = formatLocalDate()
  const streak = calculateStreak(completions)
  const consistency = calculateConsistency(completions.length, habitObj.createdAt)
  const completedToday = completions.includes(todayStr)
  const weeklyHistory = getWeeklyHistory(completions)

  return {
    ...habitObj,
    streak,
    consistency,
    completions: completions.length,
    completedToday,
    weeklyHistory,
  }
}

export async function localDemoLogin(options = {}) {
  const {
    provider = 'demo',
    email = 'demo@habittracker.app',
    name = 'Demo User',
  } = options
  readDb() // ensure seeded
  const token = makeLocalToken({
    userId: 'demo_user',
    email,
    name,
    isDemo: true,
    provider,
  })
  return {
    token,
    user: { id: 'demo_user', email, name, isDemo: true },
  }
}

export async function localRegister({ email, password, name }) {
  const validation = registerSchema.safeParse({ email, password, name })
  if (!validation.success) {
    throw createError(
      validation.error.issues?.[0]?.message || 'Invalid email or password (min 8 chars)',
      400
    )
  }

  const normalizedEmail = validation.data.email.toLowerCase()
  const db = readDb()
  if (db.users[normalizedEmail]?.password) {
    throw createError('An account with this email already exists', 409)
  }

  db.nextId += 1
  const userId = `user_${Date.now()}_${db.nextId}`
  db.users[normalizedEmail] = {
    _id: userId,
    email: normalizedEmail,
    name: validation.data.name || '',
    password: validation.data.password,
    createdAt: new Date().toISOString(),
  }
  writeDb(db)

  const token = makeLocalToken({ userId, email: normalizedEmail, name: validation.data.name || '' })
  return {
    token,
    user: { id: userId, email: normalizedEmail, name: validation.data.name || '' },
  }
}

export async function localLogin({ email, password }) {
  const validation = loginSchema.safeParse({ email, password })
  if (!validation.success) {
    throw createError('Invalid email or password', 400)
  }

  const normalizedEmail = validation.data.email.toLowerCase()
  const db = readDb()
  const user = db.users[normalizedEmail]
  if (!user || user.password !== validation.data.password) {
    throw createError('Invalid email or password', 401)
  }

  const token = makeLocalToken({ userId: user._id, email: normalizedEmail, name: user.name || '' })
  return {
    token,
    user: { id: user._id, email: normalizedEmail, name: user.name || '' },
  }
}

export async function localSendOtp({ email }) {
  const validation = sendOtpSchema.safeParse({ email })
  if (!validation.success) {
    throw createError('Invalid email format', 400)
  }

  const normalizedEmail = validation.data.email.toLowerCase()
  const otp = String(Math.floor(100000 + Math.random() * 900000))
  const db = readDb()
  const existing = db.users[normalizedEmail]
  db.nextId += 1
  db.users[normalizedEmail] = {
    _id: existing?._id || `user_${Date.now()}_${db.nextId}`,
    email: normalizedEmail,
    name: existing?.name || '',
    password: existing?.password || '',
    createdAt: existing?.createdAt || new Date().toISOString(),
    otp,
    otpExpiresAt: Date.now() + 5 * 60 * 1000,
  }
  writeDb(db)

  return {
    success: true,
    message: `Offline app OTP: ${otp}`,
    demoOtp: otp,
  }
}

export async function localVerifyOtp({ email, otp }) {
  const validation = verifyOtpSchema.safeParse({ email, otp })
  if (!validation.success) {
    throw createError('Invalid email or 6-digit OTP format', 400)
  }

  const normalizedEmail = validation.data.email.toLowerCase()
  const db = readDb()
  const user = db.users[normalizedEmail]
  if (!user || !user.otp || !user.otpExpiresAt) {
    throw createError('No OTP found. Request a new one.', 400)
  }
  if (user.otpExpiresAt < Date.now()) {
    delete user.otp
    delete user.otpExpiresAt
    writeDb(db)
    throw createError('OTP expired. Request a new one.', 400)
  }
  if (user.otp !== validation.data.otp) {
    throw createError('Invalid OTP', 400)
  }

  delete user.otp
  delete user.otpExpiresAt
  writeDb(db)

  const token = makeLocalToken({ userId: user._id, email: normalizedEmail, name: user.name || '' })
  return {
    token,
    user: { id: user._id, email: normalizedEmail, name: user.name || '' },
  }
}

export async function localGetHabits(isFamily = false) {
  const { userId } = getCurrentLocalUser()
  const db = readDb()
  const habits = Object.values(db.habits)
    .filter((h) => h.userId === userId && Boolean(h.family) === Boolean(isFamily))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

  return habits.map((h) => enrichHabit(h, db.completions[h._id] || []))
}

export async function localCreateHabit(habitData) {
  const { userId } = getCurrentLocalUser()
  const validation = validateHabitCreate(habitData)
  if (!validation.success) {
    throw createError(validation.error.issues?.[0]?.message || 'Invalid habit data', 400)
  }

  const data = validation.data
  const db = readDb()
  db.nextId += 1
  const now = new Date().toISOString()
  const habit = {
    _id: `habit_${Date.now()}_${db.nextId}`,
    userId,
    name: data.name,
    category: data.category,
    family: data.family,
    members: data.family ? Math.max(2, data.members) : 1,
    memberNames: data.memberNames,
    frequency: data.frequency,
    reminderTime: data.reminderTime,
    createdAt: now,
    updatedAt: now,
  }
  db.habits[habit._id] = habit
  db.completions[habit._id] = []
  writeDb(db)

  return enrichHabit(habit, [])
}

export async function localCompleteHabit(id) {
  const { userId } = getCurrentLocalUser()
  const db = readDb()
  const habit = db.habits[id]
  if (!habit || habit.userId !== userId) {
    throw createError('Habit not found', 404)
  }

  const today = formatLocalDate()
  const existingDates = new Set(db.completions[id] || [])
  existingDates.add(today)
  const dates = Array.from(existingDates)
  db.completions[id] = dates
  habit.updatedAt = new Date().toISOString()
  writeDb(db)

  return {
    message: 'Completed successfully',
    completion: { habitId: id, date: today },
    streak: calculateStreak(dates),
    consistency: calculateConsistency(dates.length, habit.createdAt),
    totalCompletions: dates.length,
    completedToday: true,
    weeklyHistory: getWeeklyHistory(dates),
  }
}

export async function localUpdateHabit(id, habitData) {
  const { userId } = getCurrentLocalUser()
  const validation = validateHabitUpdate(habitData)
  if (!validation.success) {
    throw createError(validation.error.issues?.[0]?.message || 'Invalid update payload', 400)
  }

  const updates = validation.data
  if (Object.keys(updates).length === 0) {
    throw createError('No valid fields to update', 400)
  }

  const db = readDb()
  const existing = db.habits[id]
  if (!existing || existing.userId !== userId) {
    throw createError('Habit not found', 404)
  }

  const updated = { ...existing, ...updates, updatedAt: new Date().toISOString() }
  db.habits[id] = updated
  writeDb(db)
  return updated
}

export async function localDeleteHabit(id) {
  const { userId } = getCurrentLocalUser()
  const db = readDb()
  const existing = db.habits[id]
  if (!existing || existing.userId !== userId) {
    throw createError('Habit not found', 404)
  }

  delete db.habits[id]
  delete db.completions[id]
  writeDb(db)
  return { message: 'Habit deleted' }
}
