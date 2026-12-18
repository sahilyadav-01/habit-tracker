export function formatLocalDate(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getRecentDateStrings(days = 7) {
  const result = []
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    result.push(formatLocalDate(d))
  }
  return result
}

export function calculateStreak(completions = []) {
  if (!completions || completions.length === 0) return 0

  const dateSet = new Set(completions.map((c) => (typeof c === 'string' ? c : c.date)))
  const cursor = new Date()
  cursor.setHours(0, 0, 0, 0)

  const todayStr = formatLocalDate(cursor)
  // If today isn't completed yet, start checking from yesterday so active streaks stay visible
  if (!dateSet.has(todayStr)) {
    cursor.setDate(cursor.getDate() - 1)
    if (!dateSet.has(formatLocalDate(cursor))) {
      return 0
    }
  }

  let streak = 0
  while (dateSet.has(formatLocalDate(cursor))) {
    streak++
    cursor.setDate(cursor.getDate() - 1)
  }

  return streak
}

export function calculateConsistency(completionsCount, createdAt) {
  if (!completionsCount || completionsCount <= 0) return 0
  const created = createdAt ? new Date(createdAt) : new Date()
  const createdTime = Number.isNaN(created.getTime()) ? Date.now() : created.getTime()
  const daysSinceCreated = Math.max(1, Math.floor((Date.now() - createdTime) / (1000 * 60 * 60 * 24)) + 1)
  return Math.min(100, Math.round((completionsCount / daysSinceCreated) * 100))
}

export function getWeeklyHistory(completions = []) {
  const dateSet = new Set(completions.map((c) => (typeof c === 'string' ? c : c.date)))
  return getRecentDateStrings(7).map((date) => ({
    date,
    completed: dateSet.has(date),
  }))
}
