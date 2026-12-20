import React, { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/router'
import HabitCard from '../components/HabitCard'
import ReminderPopup from '../components/ReminderPopup'
import HabitSuggestion from '../components/HabitSuggestion'
import Navbar from '../components/Navbar'
import { useToast } from '../components/ToastContext'
import { getHabits, createHabit, completeHabit, deleteHabit, updateHabit } from '../lib/api'
import { HABIT_CATEGORIES } from '../lib/validation'

export default function FamilyDashboard() {
  const router = useRouter()
  const { showToast } = useToast()
  const [habits, setHabits] = useState([])
  const [newHabit, setNewHabit] = useState('')
  const [newCategory, setNewCategory] = useState('Family')
  const [membersInput, setMembersInput] = useState('Mom, Dad, Sahil')
  const [sortBy, setSortBy] = useState('streak')
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      router.replace('/')
      return
    }

    const loadHabits = async () => {
      try {
        setLoading(true)
        const data = await getHabits(true)
        setHabits(data)
      } catch (err) {
        if (err.status === 401) {
          router.replace('/')
          return
        }
        showToast(err.message || 'Failed to load family habits', 'error')
      } finally {
        setLoading(false)
      }
    }
    loadHabits()
  }, [router, showToast])

  const filteredAndSortedHabits = useMemo(() => {
    return [...habits]
      .filter((h) => !searchQuery.trim() || h.name.toLowerCase().includes(searchQuery.toLowerCase()))
      .sort((a, b) => {
        switch (sortBy) {
          case 'streak':
            return (b.streak || 0) - (a.streak || 0)
          case 'consistency':
            return (b.consistency || 0) - (a.consistency || 0)
          case 'members':
            return (b.members || 1) - (a.members || 1)
          case 'name':
            return a.name.localeCompare(b.name)
          default:
            return 0
        }
      })
  }, [habits, sortBy, searchQuery])

  const familyStats = useMemo(() => {
    const total = habits.length
    const doneToday = habits.filter((h) => h.completedToday).length
    const uniqueMembers = new Set(habits.flatMap((h) => h.memberNames || []))
    const avgConsistency = total
      ? Math.round(habits.reduce((sum, h) => sum + (h.consistency || 0), 0) / total)
      : 0
    return {
      total,
      doneToday,
      memberCount: uniqueMembers.size || (habits[0]?.members || 0),
      avgConsistency,
    }
  }, [habits])

  const handleAddHabit = async (habitName) => {
    const name = (habitName || newHabit).trim()
    if (!name) return

    const memberNames = membersInput
      .split(',')
      .map((m) => m.trim())
      .filter(Boolean)

    try {
      const newHabitObj = await createHabit({
        name,
        family: true,
        category: newCategory,
        members: Math.max(2, memberNames.length || 2),
        memberNames,
      })
      setHabits((prev) => [newHabitObj, ...prev])
      setNewHabit('')
      showToast(`Added family habit "${name}"`, 'success')
    } catch (err) {
      showToast(err.message || 'Failed to add family habit', 'error')
    }
  }

  const handleDeleteHabit = async (id) => {
    if (!confirm('Remove this family habit?')) return
    try {
      await deleteHabit(id)
      setHabits((prev) => prev.filter((habit) => habit._id !== id))
      showToast('Family habit removed', 'info')
    } catch (err) {
      showToast(err.message || 'Failed to remove habit', 'error')
    }
  }

  const handleCompleteHabit = async (id) => {
    const result = await completeHabit(id)
    setHabits((prev) =>
      prev.map((h) =>
        h._id === id
          ? {
              ...h,
              streak: result.streak,
              consistency: result.consistency,
              completions: result.totalCompletions,
              completedToday: true,
              weeklyHistory: result.weeklyHistory || h.weeklyHistory,
            }
          : h
      )
    )
  }

  const handleEditHabit = async (id, updates) => {
    const updatedHabit = await updateHabit(id, updates)
    setHabits((prev) => prev.map((h) => (h._id === id ? { ...h, ...updatedHabit } : h)))
  }

  return (
    <>
      <Navbar />
      <ReminderPopup habits={habits} onDismiss={handleCompleteHabit} theme="family" />
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50 dark:from-slate-950 dark:via-slate-900 dark:to-rose-950/30 p-4 md:p-8 transition-colors">
        <div className="max-w-7xl mx-auto">
          {/* Header Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-r from-rose-500 to-pink-600 rounded-2xl shadow-lg flex items-center justify-center flex-shrink-0">
                <span className="text-2xl">👨‍👩‍👧‍👦</span>
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-rose-600 via-pink-600 to-purple-600 bg-clip-text text-transparent">
                  Family Habits
                </h1>
                <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 font-medium">
                  Build healthy routines together as a family
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:flex gap-2.5 sm:gap-3">
              <div className="bg-white/80 dark:bg-slate-900/80 px-4 py-2 rounded-xl border border-rose-200/60 dark:border-slate-800 text-center">
                <div className="text-lg font-black text-rose-600 dark:text-rose-400">{familyStats.total}</div>
                <div className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">Habits</div>
              </div>
              <div className="bg-white/80 dark:bg-slate-900/80 px-4 py-2 rounded-xl border border-rose-200/60 dark:border-slate-800 text-center">
                <div className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                  {familyStats.doneToday}/{familyStats.total}
                </div>
                <div className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">Done Today</div>
              </div>
              <div className="bg-white/80 dark:bg-slate-900/80 px-4 py-2 rounded-xl border border-rose-200/60 dark:border-slate-800 text-center">
                <div className="text-lg font-black text-purple-600 dark:text-purple-400">{familyStats.memberCount}</div>
                <div className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">Members</div>
              </div>
              <div className="bg-white/80 dark:bg-slate-900/80 px-4 py-2 rounded-xl border border-rose-200/60 dark:border-slate-800 text-center">
                <div className="text-lg font-black text-blue-600 dark:text-blue-400">{familyStats.avgConsistency}%</div>
                <div className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">Consistency</div>
              </div>
            </div>
          </div>

          {/* Add Family Habit Card */}
          <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl p-6 sm:p-8 shadow-xl border border-rose-200/50 dark:border-slate-800 mb-8">
            <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center">
              <div className="flex-1">
                <HabitSuggestion
                  value={newHabit}
                  onChange={setNewHabit}
                  onSelect={handleAddHabit}
                />
              </div>
              <div className="grid grid-cols-1 sm:flex sm:flex-nowrap gap-3">
                <input
                  type="text"
                  value={membersInput}
                  onChange={(e) => setMembersInput(e.target.value)}
                  placeholder="Members (e.g. Mom, Dad, Sahil)"
                  className="w-full sm:w-auto px-4 py-3.5 rounded-2xl border-2 border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-800 dark:text-white text-sm font-medium sm:min-w-[180px]"
                  title="Comma-separated family member names"
                />
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full sm:w-auto px-4 py-3.5 rounded-2xl border-2 border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-800 dark:text-white font-semibold text-sm"
                >
                  {HABIT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                <button
                  onClick={() => handleAddHabit()}
                  disabled={!newHabit.trim()}
                  className="w-full sm:w-auto bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-3.5 px-6 rounded-2xl shadow-lg transition-all disabled:cursor-not-allowed text-base whitespace-nowrap"
                >
                  👨‍👩‍👧‍👦 Add Family Habit
                </button>
              </div>
            </div>
          </div>

          {/* Search & Sort */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between mb-8">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="🔍 Search family habits..."
              className="sm:max-w-xs w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"
            />
            <div className="flex flex-wrap gap-2">
              {['streak', 'consistency', 'members', 'name'].map((option) => (
                <button
                  key={option}
                  onClick={() => setSortBy(option)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    sortBy === option
                      ? 'bg-gradient-to-r from-rose-500 to-pink-600 text-white shadow-md'
                      : 'bg-white/80 dark:bg-slate-800 text-gray-700 dark:text-gray-300 border border-pink-200/60 dark:border-slate-700'
                  }`}
                >
                  {option === 'streak'
                    ? '🔥 Streak'
                    : option === 'consistency'
                    ? '📈 Consistency'
                    : option === 'members'
                    ? '👥 Members'
                    : '🔤 Name'}
                </button>
              ))}
            </div>
          </div>

          {/* Habits Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array(3)
                .fill(0)
                .map((_, i) => (
                  <div
                    key={i}
                    className="bg-white/60 dark:bg-slate-800/60 p-6 rounded-2xl shadow-lg animate-pulse border border-pink-200/50 dark:border-slate-700"
                  >
                    <div className="h-6 bg-pink-200/50 dark:bg-slate-700 rounded-lg w-3/4 mb-4" />
                    <div className="h-4 bg-pink-200/50 dark:bg-slate-700 rounded w-1/2 mb-3" />
                    <div className="h-9 bg-pink-200/50 dark:bg-slate-700 rounded-xl w-full" />
                  </div>
                ))}
            </div>
          ) : filteredAndSortedHabits.length === 0 ? (
            <div className="text-center py-20 bg-white/60 dark:bg-slate-900/60 rounded-3xl border border-pink-200/50 dark:border-slate-800">
              <div className="text-6xl mb-4">👨‍👩‍👧‍👦</div>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
                No family habits yet
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Create a shared habit above to track progress with your family!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAndSortedHabits.map((habit) => (
                <HabitCard
                  key={habit._id}
                  habit={habit}
                  onComplete={handleCompleteHabit}
                  onDelete={handleDeleteHabit}
                  onEdit={handleEditHabit}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
