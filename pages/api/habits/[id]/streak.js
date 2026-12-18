import mongoose from 'mongoose'
import dbConnect from '../../../../lib/mongoose'
import Habit from '../../../../lib/models/Habit'
import Completion from '../../../../lib/models/Completion'
import { getAuthUser } from '../../../../lib/auth'
import { calculateStreak, formatLocalDate } from '../../../../lib/utils'
import { getStore } from '../../../../lib/store'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  try {
    const decoded = getAuthUser(req)
    const userId = decoded.userId
    const { id } = req.query

    const conn = await dbConnect()
    const useMongo = Boolean(conn && mongoose.Types.ObjectId.isValid(userId))

    if (useMongo) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid habit ID' })
      }
      const habit = await Habit.findOne({ _id: id, userId })
      if (!habit) {
        return res.status(404).json({ message: 'Habit not found' })
      }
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

      return res.status(200).json({ streak: calculateStreak(recentCompletions) })
    }

    const store = getStore()
    const habit = store.habits.get(id)
    if (!habit || habit.userId !== userId) {
      return res.status(404).json({ message: 'Habit not found' })
    }
    const dates = Array.from(store.completions.get(id) || [])
    return res.status(200).json({ streak: calculateStreak(dates) })
  } catch (error) {
    if (error.statusCode === 401) {
      return res.status(401).json({ message: error.message })
    }
    console.error('Streak error:', error)
    return res.status(500).json({ message: 'Internal server error' })
  }
}
