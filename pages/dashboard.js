import React, { useEffect, useState, useMemo } from 'react'
import { useRouter } from 'next/router'
import Navbar from '../components/Navbar'
import HabitCard from '../components/HabitCard'
import ReminderPopup from '../components/ReminderPopup'
import HabitSuggestion from '../components/HabitSuggestion'
import { useToast } from '../components/ToastContext'
import { getHabits, createHabit, completeHabit, deleteHabit, updateHabit } from '../lib/api'
import { HABIT_CATEGORIES } from '../lib/validation'
import { motion, AnimatePresence } from 'framer-motion'

export default function PersonalDashboard() {
  const router = useRouter()
  const { showToast } = useToast()
  const [habits, setHabits] = useState([])
  const [newHabit, setNewHabit] = useState('')
  const [newCategory, setNewCategory] = useState('Health')
  const [newReminder, setNewReminder] = useState('')
  const [habitsLoading, setHabitsLoading] = useState(true)
  const [sortBy, setSortBy] = useState('streak')
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('all')

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      router.replace('/')
      return
    }

    const loadHabits = async () => {
      try {
        setHabitsLoading(true)
        const data = await getHabits(false)
        setHabits(data)
      } catch (err) {
        if (err.status === 401) {
          router.replace('/')
          return
        }
        showToast(err.message || 'Failed to load habits', 'error')
      } finally {
        setHabitsLoading(false)
      }
    }
    loadHabits()
  }, [router, showToast])

  const filteredAndSortedHabits = useMemo(() => {
    return [...habits]
      .filter((h) => {
        if (searchQuery.trim() && !h.name.toLowerCase().includes(searchQuery.toLowerCase())) {
          return false
        }
        if (categoryFilter !== 'All' && (h.category || 'Health') !== categoryFilter) {
          return false
        }
        if (statusFilter === 'done' && !h.completedToday) return false
        if (statusFilter === 'pending' && h.completedToday) return false
        return true
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'streak':
            return (b.streak || 0) - (a.streak || 0)
          case 'consistency':
            return (b.consistency || 0) - (a.consistency || 0)
          case 'name':
            return a.name.localeCompare(b.name)
          case 'recent':
            return new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt)
          default:
            return 0
        }
      })
  }, [habits, sortBy, searchQuery, categoryFilter, statusFilter])

  const stats = useMemo(() => {
    const total = habits.length
    const doneToday = habits.filter((h) => h.completedToday).length
    const avgStreak = total ? Math.round(habits.reduce((sum, h) => sum + (h.streak || 0), 0) / total) : 0
    const avgConsistency = total
      ? Math.round(habits.reduce((sum, h) => sum + (h.consistency || 0), 0) / total)
      : 0
    return { total, doneToday, avgStreak, avgConsistency }
  }, [habits])

  const handleAddHabit = async (habitName) => {
    const name = (habitName || newHabit).trim()
    if (!name) return
    try {
      const newHabitObj = await createHabit({
        name,
        family: false,
        category: newCategory,
        reminderTime: newReminder,
      })
      setHabits((prev) => [newHabitObj, ...prev])
      setNewHabit('')
      setNewReminder('')
      showToast(`Added "${name}"`, 'success')
    } catch (err) {
      showToast(err.message || 'Failed to add habit', 'error')
    }
  }

  const handleDeleteHabit = async (id) => {
    if (!confirm('Delete this habit?')) return
    try {
      await deleteHabit(id)
      setHabits((prev) => prev.filter((habit) => habit._id !== id))
      showToast('Habit deleted', 'info')
    } catch (err) {
      showToast(err.message || 'Failed to delete habit', 'error')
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

  const todayPercent = stats.total ? Math.round((stats.doneToday / stats.total) * 100) : 0

  return (
    <>
      <Navbar />
      <ReminderPopup habits={habits} onDismiss={handleCompleteHabit} theme="personal" />
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 dark:from-slate-950 dark:via-slate-900 dark:to-emerald-950/30 p-4 md:p-8 transition-colors">
        <div className="max-w-7xl mx-auto">
          {/* Hero Stats */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8"
          >
            <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-2xl p-5 sm:p-6 shadow-lg border border-emerald-200/50 dark:border-slate-800">
              <div className="text-2xl mb-1.5">📊</div>
              <div className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">{stats.total}</div>
              <div className="text-xs sm:text-sm font-semibold text-gray-500 dark:text-gray-400">Total Habits</div>
            </div>

            <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-2xl p-5 sm:p-6 shadow-lg border border-emerald-200/50 dark:border-slate-800">
              <div className="text-2xl mb-1.5">✅</div>
              <div className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400">
                {stats.doneToday}/{stats.total}
              </div>
              <div className="w-full bg-gray-200 dark:bg-slate-700 h-1.5 rounded-full mt-2 overflow-hidden">
                <div className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500" style={{ width: `${todayPercent}%` }} />
              </div>
              <div className="text-xs sm:text-sm font-semibold text-gray-500 dark:text-gray-400 mt-1">Done Today ({todayPercent}%)</div>
            </div>

            <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-2xl p-5 sm:p-6 shadow-lg border border-emerald-200/50 dark:border-slate-800">
              <div className="text-2xl mb-1.5">🔥</div>
              <div className="text-2xl sm:text-3xl font-black text-orange-600 dark:text-orange-400">{stats.avgStreak}</div>
              <div className="text-xs sm:text-sm font-semibold text-gray-500 dark:text-gray-400">Avg Streak (days)</div>
            </div>

            <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-2xl p-5 sm:p-6 shadow-lg border border-emerald-200/50 dark:border-slate-800">
              <div className="text-2xl mb-1.5">📈</div>
              <div className="text-2xl sm:text-3xl font-black text-blue-600 dark:text-blue-400">{stats.avgConsistency}%</div>
              <div className="text-xs sm:text-sm font-semibold text-gray-500 dark:text-gray-400">Avg Consistency</div>
            </div>
          </motion.div>

          {/* Add Habit Section */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl rounded-3xl p-6 sm:p-8 shadow-xl border border-emerald-200/50 dark:border-slate-800 mb-8"
          >
            <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center">
              <div className="flex-1">
                <HabitSuggestion
                  value={newHabit}
                  onChange={setNewHabit}
                  onSelect={handleAddHabit}
                />
              </div>
              <div className="grid grid-cols-2 sm:flex sm:flex-nowrap gap-3">
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full sm:w-auto px-4 py-3.5 rounded-2xl border-2 border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-800 dark:text-white font-semibold text-sm"
                  aria-label="Habit category"
                >
                  {HABIT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                <input
                  type="time"
                  value={newReminder}
                  onChange={(e) => setNewReminder(e.target.value)}
                  className="w-full sm:w-auto px-3 py-3.5 rounded-2xl border-2 border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-800 dark:text-white font-semibold text-sm"
                  title="Optional daily reminder time"
                  aria-label="Reminder time"
                />
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleAddHabit()}
                  disabled={!newHabit.trim()}
                  className="col-span-2 w-full sm:w-auto bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-3.5 px-7 rounded-2xl shadow-lg transition-all disabled:cursor-not-allowed text-base flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  🙌 Add Habit
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* Search, Filter & Sort Controls */}
          <div className="flex flex-col gap-4 mb-8">
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="🔍 Search habits..."
                className="sm:max-w-xs w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />

              <div className="flex flex-wrap gap-2">
                {['all', 'pending', 'done'].map((status) => (
                  <button
                    key={status}
                    onClick={() => setStatusFilter(status)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                      statusFilter === status
                        ? 'bg-emerald-600 text-white shadow-md'
                        : 'bg-white/80 dark:bg-slate-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-slate-700'
                    }`}
                  >
                    {status === 'all' ? 'All' : status === 'pending' ? 'Pending Today' : 'Done Today ✓'}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {['All', ...HABIT_CATEGORIES].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                      categoryFilter === cat
                        ? 'bg-teal-600 text-white shadow-sm'
                        : 'bg-white/70 dark:bg-slate-800/80 text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-slate-800'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-2">
                {['streak', 'consistency', 'name', 'recent'].map((option) => (
                  <button
                    key={option}
                    onClick={() => setSortBy(option)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      sortBy === option
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md'
                        : 'bg-white/80 dark:bg-slate-800 text-gray-700 dark:text-gray-300 border border-emerald-200/60 dark:border-slate-700'
                    }`}
                  >
                    {option === 'streak'
                      ? '🔥 Streak'
                      : option === 'consistency'
                      ? '📈 Consistency'
                      : option === 'recent'
                      ? '🕒 Recent'
                      : '🔤 Name'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Habits Grid */}
          {habitsLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array(4)
                .fill(0)
                .map((_, i) => (
                  <div
                    key={i}
                    className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-md p-6 rounded-2xl shadow-lg animate-pulse border border-emerald-200/50 dark:border-slate-700"
                  >
                    <div className="h-6 bg-emerald-200/50 dark:bg-slate-700 rounded-lg w-3/4 mb-4" />
                    <div className="space-y-3">
                      <div className="h-4 bg-emerald-200/50 dark:bg-slate-700 rounded w-1/2" />
                      <div className="h-3 bg-emerald-200/50 dark:bg-slate-700 rounded-full w-full" />
                      <div className="h-9 bg-emerald-200/50 dark:bg-slate-700 rounded-xl w-full mt-4" />
                    </div>
                  </div>
                ))}
            </div>
          ) : habits.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-7xl mb-4">🙌</div>
              <h2 className="text-3xl sm:text-4xl font-black bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent mb-3">
                Start Your Journey!
              </h2>
              <p className="text-base sm:text-lg text-gray-600 dark:text-gray-400 max-w-md mx-auto">
                Add your first habit above and watch your daily streak grow.
              </p>
            </div>
          ) : filteredAndSortedHabits.length === 0 ? (
            <div className="text-center py-16 bg-white/60 dark:bg-slate-900/60 rounded-3xl border border-gray-200 dark:border-slate-800">
              <p className="text-lg font-semibold text-gray-700 dark:text-gray-300">
                No habits match your current filters.
              </p>
              <button
                onClick={() => {
                  setSearchQuery('')
                  setCategoryFilter('All')
                  setStatusFilter('all')
                }}
                className="mt-3 text-sm font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <AnimatePresence>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredAndSortedHabits.map((habit) => (
                  <motion.div
                    key={habit._id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.25 }}
                  >
                    <HabitCard
                      habit={habit}
                      onComplete={handleCompleteHabit}
                      onDelete={handleDeleteHabit}
                      onEdit={handleEditHabit}
                    />
                  </motion.div>
                ))}
              </div>
            </AnimatePresence>
          )}
        </div>
      </div>
    </>
  )
}
