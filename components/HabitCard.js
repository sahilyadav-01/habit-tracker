import { useState, useEffect } from 'react'
import { useToast } from './ToastContext'
import { HABIT_CATEGORIES } from '../lib/validation'

const CATEGORY_COLORS = {
  Health: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  Fitness: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300',
  Mindfulness: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300',
  Learning: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  Family: 'bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-300',
  Productivity: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300',
  Other: 'bg-gray-100 text-gray-700 dark:bg-slate-700 dark:text-gray-300',
}

export default function HabitCard({ habit, onComplete, onDelete, onEdit }) {
  const { showToast } = useToast()
  const [isCompleting, setIsCompleting] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editName, setEditName] = useState(habit.name || '')
  const [editCategory, setEditCategory] = useState(habit.category || 'Health')
  const [editReminder, setEditReminder] = useState(habit.reminderTime || '')
  const [isSaving, setIsSaving] = useState(false)
  const [localStreak, setLocalStreak] = useState(habit.streak || 0)

  useEffect(() => {
    setLocalStreak(habit.streak || 0)
  }, [habit.streak])

  const handleComplete = async () => {
    if (isCompleting || habit.completedToday) return
    setIsCompleting(true)
    const nextStreak = localStreak + 1
    try {
      await onComplete(habit._id)
      if (nextStreak === 7) showToast('First Week Streak! Amazing!', 'milestone')
      else if (nextStreak === 30) showToast('30 Day Legend! Keep going!', 'milestone')
      else if (nextStreak > 0 && nextStreak % 7 === 0) showToast(`${nextStreak} Day Streak!`, 'milestone')
      else showToast(`Checked off "${habit.name}" for today!`, 'success')
    } catch (err) {
      showToast(err.message || 'Failed to mark habit complete', 'error')
    } finally {
      setIsCompleting(false)
    }
  }

  const handleEdit = () => {
    setEditName(habit.name)
    setEditCategory(habit.category || 'Health')
    setEditReminder(habit.reminderTime || '')
    setIsEditing(true)
  }

  const handleSaveEdit = async () => {
    const trimmed = editName.trim()
    if (!trimmed) return
    if (
      trimmed === habit.name &&
      editCategory === (habit.category || 'Health') &&
      editReminder === (habit.reminderTime || '')
    ) {
      setIsEditing(false)
      return
    }
    if (!onEdit) return
    setIsSaving(true)
    try {
      await onEdit(habit._id, {
        name: trimmed,
        category: editCategory,
        reminderTime: editReminder,
      })
      showToast('Habit updated', 'success')
      setIsEditing(false)
    } catch (err) {
      showToast(err.message || 'Update failed', 'error')
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancelEdit = () => {
    setIsEditing(false)
    setEditName(habit.name)
  }

  const handleDelete = async () => {
    if (isDeleting) return
    setIsDeleting(true)
    try {
      await onDelete(habit._id)
    } catch (err) {
      showToast(err.message || 'Failed to delete habit', 'error')
    } finally {
      setIsDeleting(false)
    }
  }

  const consistencyPercent = Math.min(habit.consistency || 0, 100)
  const getStreakEmoji = (streak) => (streak >= 30 ? '🔥' : streak >= 7 ? '⚡' : streak >= 3 ? '👍' : '📈')
  const category = habit.category || 'Health'
  const weeklyHistory = habit.weeklyHistory || []

  return (
    <div
      className={`bg-white/95 dark:bg-slate-800/95 p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200 border-l-4 ${
        habit.completedToday
          ? 'border-emerald-500 ring-1 ring-emerald-500/20'
          : habit.family
          ? 'border-pink-500'
          : 'border-blue-500'
      }`}
    >
      {/* Top Badges */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${CATEGORY_COLORS[category] || CATEGORY_COLORS.Other}`}>
            {category}
          </span>
          {habit.reminderTime && (
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
              ⏰ {habit.reminderTime}
            </span>
          )}
          {habit.family && (
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300">
              👥 {habit.members || 1}
            </span>
          )}
        </div>
        <span className="text-2xl" title={`${localStreak} day streak`}>
          {getStreakEmoji(localStreak)}
        </span>
      </div>

      {/* Title / Edit Form */}
      <div className="mb-4">
        {isEditing ? (
          <div className="space-y-2.5">
            <input
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveEdit()
                if (e.key === 'Escape') handleCancelEdit()
              }}
              className="w-full p-2.5 border-2 border-blue-400 rounded-xl focus:border-blue-500 focus:outline-none text-base font-bold bg-blue-50 dark:bg-slate-700 dark:text-white"
              autoFocus
            />
            <div className="flex flex-col sm:flex-row gap-2">
              <select
                value={editCategory}
                onChange={(e) => setEditCategory(e.target.value)}
                className="flex-1 p-2 text-xs font-medium rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 dark:text-white"
              >
                {HABIT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <input
                type="time"
                value={editReminder}
                onChange={(e) => setEditReminder(e.target.value)}
                className="w-full sm:w-auto p-2 text-xs font-medium rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 dark:text-white"
                title="Reminder time"
              />
            </div>
          </div>
        ) : (
          <h2 className="text-lg sm:text-xl font-bold text-gray-800 dark:text-white leading-snug">
            {habit.name}
          </h2>
        )}
      </div>

      {/* Family Members Chips */}
      {habit.family && habit.memberNames && habit.memberNames.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {habit.memberNames.map((member, idx) => (
            <span
              key={idx}
              className="text-[11px] px-2 py-0.5 rounded-md bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300 font-medium"
            >
              {member}
            </span>
          ))}
        </div>
      )}

      {/* Stats & 7-Day Dots */}
      <div className="space-y-2.5 mb-4">
        <div className="flex justify-between text-sm text-gray-600 dark:text-gray-300">
          <span>Streak</span>
          <span className="font-bold text-blue-600 dark:text-blue-400">{localStreak} days</span>
        </div>

        <div className="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
          <div
            className="bg-gradient-to-r from-emerald-400 to-blue-500 h-2 rounded-full transition-all duration-500"
            style={{ width: `${consistencyPercent}%` }}
            title={`${consistencyPercent}% consistency`}
          />
        </div>

        <div className="flex justify-between items-center text-xs text-gray-500 dark:text-gray-400">
          <span>{consistencyPercent}% consistency</span>
          <span>{habit.completions || 0} total</span>
        </div>

        {weeklyHistory.length > 0 && (
          <div className="pt-1 flex items-center justify-between">
            <span className="text-[11px] text-gray-400 dark:text-gray-500 font-medium">Last 7 days</span>
            <div className="flex gap-1.5">
              {weeklyHistory.map((day) => (
                <span
                  key={day.date}
                  title={`${day.date}: ${day.completed ? 'Completed' : 'Missed'}`}
                  className={`w-3 h-3 rounded-full transition-colors ${
                    day.completed
                      ? 'bg-emerald-500 shadow-sm shadow-emerald-500/40'
                      : 'bg-gray-200 dark:bg-slate-700'
                  }`}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={handleComplete}
          disabled={isCompleting || isDeleting || isEditing || isSaving || habit.completedToday}
          className={`flex-1 font-semibold py-2.5 px-4 rounded-xl shadow-sm transition-all duration-200 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 text-sm ${
            habit.completedToday
              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 border border-emerald-300/60 dark:border-emerald-700/50'
              : 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-md hover:shadow-lg disabled:opacity-50'
          }`}
        >
          {isCompleting ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Marking...
            </>
          ) : habit.completedToday ? (
            'Done Today ✓'
          ) : (
            'Mark Done ✅'
          )}
        </button>

        {isEditing ? (
          <>
            <button
              onClick={handleSaveEdit}
              disabled={isSaving || !editName.trim()}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2.5 px-3.5 rounded-xl shadow-sm transition-all disabled:opacity-50 text-sm"
            >
              {isSaving ? 'Saving...' : 'Save'}
            </button>
            <button
              onClick={handleCancelEdit}
              disabled={isSaving}
              className="bg-gray-400 hover:bg-gray-500 text-white font-medium py-2.5 px-3.5 rounded-xl shadow-sm transition-all disabled:opacity-50 text-sm"
            >
              Cancel
            </button>
          </>
        ) : (
          <>
            {onEdit && (
              <button
                onClick={handleEdit}
                className="bg-amber-500 hover:bg-amber-600 text-white font-medium py-2.5 px-3 rounded-xl shadow-sm transition-all text-sm"
                title="Edit habit"
                aria-label="Edit habit"
              >
                ✏️
              </button>
            )}
            <button
              onClick={handleDelete}
              disabled={isCompleting || isDeleting || isEditing || isSaving}
              className="bg-rose-500 hover:bg-rose-600 text-white font-medium py-2.5 px-3 rounded-xl shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              title="Delete habit"
              aria-label="Delete habit"
            >
              {isDeleting ? '...' : '🗑️'}
            </button>
          </>
        )}
      </div>
    </div>
  )
}
