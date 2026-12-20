import { useState, useEffect } from 'react'
import { useToast } from './ToastContext'
import { HABIT_CATEGORIES } from '../lib/validation'
import { FlameIcon, CheckIcon, ClockIcon, UsersIcon, EditIcon, TrashIcon } from './AppIcons'

const CATEGORY_COLORS = {
  Health: 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300 border-emerald-500/20',
  Fitness: 'bg-orange-500/10 text-orange-700 dark:bg-orange-400/15 dark:text-orange-300 border-orange-500/20',
  Mindfulness: 'bg-purple-500/10 text-purple-700 dark:bg-purple-400/15 dark:text-purple-300 border-purple-500/20',
  Learning: 'bg-blue-500/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300 border-blue-500/20',
  Family: 'bg-pink-500/10 text-pink-700 dark:bg-pink-400/15 dark:text-pink-300 border-pink-500/20',
  Productivity: 'bg-indigo-500/10 text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300 border-indigo-500/20',
  Other: 'bg-slate-500/10 text-slate-700 dark:bg-slate-700/60 dark:text-slate-300 border-slate-500/20',
}

function getDayInitial(dateStr) {
  const parts = String(dateStr).split('-').map(Number)
  if (parts.length !== 3) return '•'
  const d = new Date(parts[0], parts[1] - 1, parts[2])
  return ['S', 'M', 'T', 'W', 'T', 'F', 'S'][d.getDay()] || '•'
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
  const category = habit.category || 'Health'
  const weeklyHistory = habit.weeklyHistory || []

  return (
    <div
      className={`bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl p-5 rounded-3xl shadow-sm hover:shadow-md transition-all duration-200 border ${
        habit.completedToday
          ? 'border-emerald-400/70 dark:border-emerald-500/40 ring-1 ring-emerald-500/15'
          : habit.family
          ? 'border-rose-200/80 dark:border-slate-800'
          : 'border-slate-200/80 dark:border-slate-800'
      }`}
    >
      {/* Top Badges + Streak & Quick Actions */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          <span
            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
              CATEGORY_COLORS[category] || CATEGORY_COLORS.Other
            }`}
          >
            {category}
          </span>
          {habit.reminderTime && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300 border border-amber-500/20">
              <ClockIcon className="w-3 h-3" />
              {habit.reminderTime}
            </span>
          )}
          {habit.family && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300 border border-rose-500/20">
              <UsersIcon className="w-3 h-3" />
              {habit.members || 1}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 flex-shrink-0">
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold ${
              localStreak >= 7
                ? 'bg-orange-500/15 text-orange-600 dark:text-orange-300'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}
            title={`${localStreak} day streak`}
          >
            <FlameIcon className="w-3.5 h-3.5 text-orange-500" />
            {localStreak}d
          </span>
          {!isEditing && (
            <>
              {onEdit && (
                <button
                  onClick={handleEdit}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  title="Edit habit"
                  aria-label="Edit habit"
                >
                  <EditIcon className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={handleDelete}
                disabled={isCompleting || isDeleting || isSaving}
                className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors disabled:opacity-40"
                title="Delete habit"
                aria-label="Delete habit"
              >
                <TrashIcon className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Title / Edit Form */}
      <div className="mb-3.5">
        {isEditing ? (
          <div className="space-y-2.5">
            <input
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveEdit()
                if (e.key === 'Escape') handleCancelEdit()
              }}
              className="w-full p-2.5 border-2 border-indigo-400 rounded-xl focus:border-indigo-500 focus:outline-none text-base font-bold bg-indigo-50/50 dark:bg-slate-800 dark:text-white"
              autoFocus
            />
            <div className="flex flex-col sm:flex-row gap-2">
              <select
                value={editCategory}
                onChange={(e) => setEditCategory(e.target.value)}
                className="flex-1 p-2 text-xs font-semibold rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-white"
              >
                {HABIT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <input
                type="time"
                value={editReminder}
                onChange={(e) => setEditReminder(e.target.value)}
                className="w-full sm:w-auto p-2 text-xs font-semibold rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-white"
                title="Reminder time"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleSaveEdit}
                disabled={isSaving || !editName.trim()}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-3 rounded-xl text-xs transition-all disabled:opacity-50"
              >
                {isSaving ? 'Saving...' : 'Save Changes'}
              </button>
              <button
                onClick={handleCancelEdit}
                disabled={isSaving}
                className="bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-semibold py-2 px-3 rounded-xl text-xs transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <h2 className="text-[17px] font-bold text-slate-900 dark:text-white leading-snug">
            {habit.name}
          </h2>
        )}
      </div>

      {/* Family Members Chips */}
      {habit.family && habit.memberNames && habit.memberNames.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3.5">
          {habit.memberNames.map((member, idx) => (
            <span
              key={idx}
              className="text-[11px] px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold"
            >
              {member}
            </span>
          ))}
        </div>
      )}

      {/* Consistency Bar + 7-Day Streak Strip */}
      <div className="space-y-3 mb-4">
        <div>
          <div className="flex justify-between items-center text-xs mb-1.5">
            <span className="font-semibold text-slate-500 dark:text-slate-400">
              {consistencyPercent}% consistency
            </span>
            <span className="font-semibold text-slate-400 dark:text-slate-500">
              {habit.completions || 0} check-ins
            </span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
            <div
              className={`h-1.5 rounded-full transition-all duration-500 ${
                habit.family
                  ? 'bg-gradient-to-r from-rose-500 to-pink-500'
                  : 'bg-gradient-to-r from-emerald-500 to-teal-500'
              }`}
              style={{ width: `${consistencyPercent}%` }}
            />
          </div>
        </div>

        {weeklyHistory.length > 0 && (
          <div className="grid grid-cols-7 gap-1 pt-0.5">
            {weeklyHistory.map((day) => (
              <div key={day.date} className="flex flex-col items-center gap-1" title={`${day.date}: ${day.completed ? 'Completed' : 'Missed'}`}>
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500">
                  {getDayInitial(day.date)}
                </span>
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                    day.completed
                      ? habit.family
                        ? 'bg-rose-500 text-white shadow-sm shadow-rose-500/30'
                        : 'bg-emerald-500 text-white shadow-sm shadow-emerald-500/30'
                      : 'bg-slate-100 dark:bg-slate-800 text-transparent border border-slate-200/70 dark:border-slate-700/70'
                  }`}
                >
                  <CheckIcon className="w-3 h-3" />
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Primary Action Button */}
      {!isEditing && (
        <button
          onClick={handleComplete}
          disabled={isCompleting || isDeleting || isSaving || habit.completedToday}
          className={`w-full font-bold py-2.5 px-4 rounded-2xl transition-all duration-200 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm active:scale-[0.98] ${
            habit.completedToday
              ? 'bg-emerald-500/15 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300 border border-emerald-500/30'
              : habit.family
              ? 'bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white shadow-md shadow-rose-500/20 disabled:opacity-50'
              : 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-md shadow-emerald-500/20 disabled:opacity-50'
          }`}
        >
          {isCompleting ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Completing...
            </>
          ) : habit.completedToday ? (
            <>
              <CheckIcon className="w-4 h-4" />
              Completed Today
            </>
          ) : (
            <>
              <CheckIcon className="w-4 h-4" />
              Complete Today
            </>
          )}
        </button>
      )}
    </div>
  )
}
