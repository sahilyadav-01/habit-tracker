import mongoose from 'mongoose'
import dbConnect from '../../../lib/mongoose'
import Habit from '../../../lib/models/Habit'
import Completion from '../../../lib/models/Completion'
import { getAuthUser } from '../../../lib/auth'
import { validateHabitCreate } from '../../../lib/validation'
import {
  calculateStreak,
  calculateConsistency,
  formatLocalDate,
  getWeeklyHistory,
} from '../../../lib/utils'
import { getStore, genId } from '../../../lib/store'

function enrichHabit(habitObj, completions = []) {
  const todayStr = formatLocalDate()
  const streak = calculateStreak(completions)
  const consistency = calculateConsistency(completions.length, habitObj.createdAt)
  const completedToday = completions.some((c) => (typeof c === 'string' ? c : c.date) === todayStr)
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

export default async function handler(req, res) {
  try {
    const decoded = getAuthUser(req)
    const userId = decoded.userId

    const conn = await dbConnect()
    const useMongo = Boolean(conn && mongoose.Types.ObjectId.isValid(userId))

    if (req.method === 'GET') {
      const isFamily = req.query.family === 'true'

      if (useMongo) {
        const habits = await Habit.find({
          userId,
          ...(isFamily ? { family: true } : { family: { $ne: true } }),
        })
          .sort({ createdAt: -1 })
          .lean()

        const habitIds = habits.map((h) => h._id)
        const oneYearAgo = new Date()
        oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1)
        const oneYearAgoStr = formatLocalDate(oneYearAgo)

        // Single batch query instead of N+1
        const allCompletions = habitIds.length
          ? await Completion.find({
              habitId: { $in: habitIds },
              date: { $gte: oneYearAgoStr },
            })
              .sort({ date: -1 })
              .lean()
          : []

        const completionsByHabit = new Map()
        for (const c of allCompletions) {
          const key = c.habitId.toString()
          if (!completionsByHabit.has(key)) completionsByHabit.set(key, [])
          completionsByHabit.get(key).push(c)
        }

        const enriched = habits.map((h) =>
          enrichHabit(h, completionsByHabit.get(h._id.toString()) || [])
        )
        return res.status(200).json(enriched)
      }

      // In-memory store
      const store = getStore()
      const habits = Array.from(store.habits.values())
        .filter((h) => h.userId === userId && Boolean(h.family) === isFamily)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

      const enriched = habits.map((h) => {
        const dates = Array.from(store.completions.get(h._id) || [])
        return enrichHabit(h, dates)
      })
      return res.status(200).json(enriched)
    }

    if (req.method === 'POST') {
      const validation = validateHabitCreate(req.body)
      if (!validation.success) {
        return res.status(400).json({
          message: validation.error.issues?.[0]?.message || 'Invalid habit data',
        })
      }

      const data = validation.data

      if (useMongo) {
        const habit = await Habit.create({
          userId,
          name: data.name,
          category: data.category,
          family: data.family,
          members: data.family ? Math.max(2, data.members) : 1,
          memberNames: data.memberNames,
          frequency: data.frequency,
          reminderTime: data.reminderTime,
        })
        return res.status(201).json(enrichHabit(habit.toObject(), []))
      }

      // In-memory store
      const store = getStore()
      const now = new Date()
      const habit = {
        _id: genId('habit'),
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
      store.habits.set(habit._id, habit)
      store.completions.set(habit._id, new Set())
      return res.status(201).json(enrichHabit(habit, []))
    }

    return res.status(405).json({ message: 'Method not allowed' })
  } catch (error) {
    if (error.statusCode === 401) {
      return res.status(401).json({ message: error.message })
    }
    console.error('Habits API error:', error)
    return res.status(500).json({ message: 'Internal server error' })
  }
}
