import mongoose from 'mongoose'
import dbConnect from '../../../lib/mongoose'
import Habit from '../../../lib/models/Habit'
import Completion from '../../../lib/models/Completion'
import { getAuthUser } from '../../../lib/auth'
import { validateHabitUpdate } from '../../../lib/validation'
import { getStore } from '../../../lib/store'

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

    if (req.method === 'PUT') {
      const validation = validateHabitUpdate(req.body)
      if (!validation.success) {
        return res.status(400).json({
          message: validation.error.issues?.[0]?.message || 'Invalid update payload',
        })
      }

      const updates = validation.data
      if (Object.keys(updates).length === 0) {
        return res.status(400).json({ message: 'No valid fields to update' })
      }

      if (useMongo) {
        const habit = await Habit.findOneAndUpdate(
          { _id: id, userId },
          { ...updates, updatedAt: new Date() },
          { new: true, runValidators: true }
        )
        if (!habit) {
          return res.status(404).json({ message: 'Habit not found' })
        }
        return res.status(200).json(habit)
      }

      const store = getStore()
      const existing = store.habits.get(id)
      if (!existing || existing.userId !== userId) {
        return res.status(404).json({ message: 'Habit not found' })
      }
      const updated = { ...existing, ...updates, updatedAt: new Date() }
      store.habits.set(id, updated)
      return res.status(200).json(updated)
    }

    if (req.method === 'DELETE') {
      if (useMongo) {
        const habit = await Habit.findOneAndDelete({ _id: id, userId })
        if (!habit) {
          return res.status(404).json({ message: 'Habit not found' })
        }
        await Completion.deleteMany({ habitId: id })
        return res.status(200).json({ message: 'Habit deleted' })
      }

      const store = getStore()
      const existing = store.habits.get(id)
      if (!existing || existing.userId !== userId) {
        return res.status(404).json({ message: 'Habit not found' })
      }
      store.habits.delete(id)
      store.completions.delete(id)
      return res.status(200).json({ message: 'Habit deleted' })
    }

    return res.status(405).json({ message: 'Method not allowed' })
  } catch (error) {
    if (error.statusCode === 401) {
      return res.status(401).json({ message: error.message })
    }
    console.error('Habit [id] API error:', error)
    return res.status(500).json({ message: 'Internal server error' })
  }
}
