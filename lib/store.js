import { formatLocalDate } from './utils'

function createInitialStore() {
  const users = new Map()
  const habits = new Map()
  const completions = new Map()

  const now = new Date()
  const daysAgo = (n) => {
    const d = new Date(now)
    d.setDate(d.getDate() - n)
    return d
  }
  const dateDaysAgo = (n) => formatLocalDate(daysAgo(n))

  // Seed demo habits for demo_user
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
      createdAt: daysAgo(14),
      updatedAt: now,
      dates: [0, 1, 2, 3, 4, 6, 7, 9],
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
      createdAt: daysAgo(10),
      updatedAt: now,
      dates: [1, 2, 3, 4, 5],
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
      createdAt: daysAgo(7),
      updatedAt: now,
      dates: [0, 1, 3, 5],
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
      createdAt: daysAgo(12),
      updatedAt: now,
      dates: [1, 2, 4, 7, 8],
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
      createdAt: daysAgo(10),
      updatedAt: now,
      dates: [0, 1, 2, 3, 5, 6],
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
      createdAt: daysAgo(14),
      updatedAt: now,
      dates: [1, 8],
    },
  ]

  for (const h of seedHabits) {
    const { dates, ...habitData } = h
    habits.set(h._id, habitData)
    completions.set(h._id, new Set(dates.map(dateDaysAgo)))
  }

  return { users, habits, completions, nextId: 100 }
}

export function getStore() {
  if (!global.__habitTrackerStore) {
    global.__habitTrackerStore = createInitialStore()
  }
  return global.__habitTrackerStore
}

export function genId(prefix = 'id') {
  const store = getStore()
  store.nextId += 1
  return `${prefix}_${Date.now()}_${store.nextId}`
}
