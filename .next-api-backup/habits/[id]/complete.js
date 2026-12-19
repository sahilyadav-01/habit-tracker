import mongoose from 'mongoose'
import dbConnect from '../../../../lib/mongoose'
import Habit from '../../../../lib/models/Habit'
import Completion from '../../../../lib/models/Completion'
import { getAuthUser } from '../../../../lib/auth'
import {
  calculateStreak,
  calculateConsistency,
  formatLocalDate,
  getWeeklyHistory,
} from '../../../../lib/utils'
import { validateHabitComplete } from '../../../../lib/validation'
import { getStore } from '../../../../lib/store'

export default async function handler(req, res) {
  try {
    const decoded = getAuthUser(req)
    const userId = decoded.userId
    const { id } = req.query

    const conn = await dbConnect()
    const useMongo = Boolean(conn && mongoose.Types.ObjectId.isValid(userId))

    if (useMongo && !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid habit ID' })
    }

    if (req.method === 'POST' || req.method === 'PATCH') {
      const validation = validateHabitComplete(req.body)
      if (!validation.success) {
        return res.status(400).json({ message: 'Invalid request body' })
      }

      const today = formatLocalDate()

      if (useMongo) {
        const habit = await Habit.findOne({ _id: id, userId })
        if (!habit) {
          return res.status(404).json({ message: 'Habit not found' })
        }

        const completion = await Completion.findOneAndUpdate(
          { habitId: id, date: today },
          { habitId: id, date: today },
          { upsert: true, new: true }
        )

        const oneYearAgo = new Date()
        oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1)
        const oneYearAgoStr = formatLocalDate(oneYearAgo)

        const recentCompletions = await Completion.find({
          habitId: id,
          date: { $gte: oneYearAgoStr },
        })
          .sort({ date: -1 })
          .limit(366)
          .lean()

        const streak = calculateStreak(recentCompletions)
        const consistency = calculateConsistency(recentCompletions.length, habit.createdAt)
        const weeklyHistory = getWeeklyHistory(recentCompletions)

        return res.status(200).json({
          message: 'Completed successfully',
          completion,
          streak,
          consistency,
          totalCompletions: recentCompletions.length,
          completedToday: true,
          weeklyHistory,
        })
      }

      // In-memory fallback
      const store = getStore()
      const habit = store.habits.get(id)
      if (!habit || habit.userId !== userId) {
        return res.status(404).json({ message: 'Habit not found' })
      }

      if (!store.completions.has(id)) {
        store.completions.set(id, new Set())
      }
      const dateSet = store.completions.get(id)
      dateSet.add(today)
      const dates = Array.from(dateSet)

      const streak = calculateStreak(dates)
      const consistency = calculateConsistency(dates.length, habit.createdAt)
      const weeklyHistory = getWeeklyHistory(dates)

      return res.status(200).json({
        message: 'Completed successfully',
        completion: { habitId: id, date: today },
        streak,
        consistency,
        totalCompletions: dates.length,
        completedToday: true,
        weeklyHistory,
      })
    }

    if (req.method === 'GET') {
      if (useMongo) {
        const habit = await Habit.findOne({ _id: id, userId })
        if (!habit) {
          return res.status(404).json({ message: 'Habit not found' })
        }
        const completions = await Completion.find({ habitId: id }).sort({ date: -1 }).limit(100)
        return res.status(200).json(completions)
      }

      const store = getStore()
      const habit = store.habits.get(id)
      if (!habit || habit.userId !== userId) {
        return res.status(404).json({ message: 'Habit not found' })
      }
      const dates = Array.from(store.completions.get(id) || []).sort((a, b) => b.localeCompare(a))
      return res.status(200).json(dates.map((date) => ({ habitId: id, date })))
    }

    return res.status(405).json({ message: 'Method not allowed' })
  } catch (error) {
    if (error.statusCode === 401) {
      return res.status(401).json({ message: error.message })
    }
    console.error('Complete error:', error)
    return res.status(500).json({ message: 'Internal server error' })
  }
}
