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
import { PlusIcon, SlidersIcon, SearchIcon, FlameIcon, TrendingIcon, SparklesIcon } from '../components/AppIcons'

export default function PersonalDashboard() {
  const router = useRouter()
  const { showToast } = useToast()
  const [habits, setHabits] = useState([])
  const [newHabit, setNewHabit] = useState('')
  const [newCategory, setNewCategory] = useState('Health')
  const [newReminder, setNewReminder] = useState('')
  const [showAddOptions, setShowAddOptions] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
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
      setShowAddOptions(false)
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
  const ringRadius = 26
  const ringCircumference = 2 * Math.PI * ringRadius
  const ringOffset = ringCircumference - (todayPercent / 100) * ringCircumference

  return (
    <>
      <Navbar />
      <ReminderPopup habits={habits} onDismiss={handleCompleteHabit} theme="personal" />
      <div className="min-h-[100dvh] bg-gradient-to-br from-slate-50 via-emerald-50/40 to-teal-50/60 dark:from-slate-950 dark:via-slate-900 dark:to-emerald-950/20 px-4 py-4 sm:p-6 md:p-8 transition-colors">
        <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6">
          {/* Compact Daily Progress Hero */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl p-5 sm:p-6 bg-gradient-to-br from-slate-900 via-emerald-950 to-teal-900 text-white shadow-xl shadow-emerald-950/15 border border-emerald-500/20"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="relative w-16 h-16 flex-shrink-0 flex items-center justify-center">
                  <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                    <circle
                      cx="32"
                      cy="32"
                      r={ringRadius}
                      stroke="rgba(255,255,255,0.16)"
                      strokeWidth="6"
                      fill="none"
                    />
                    <circle
                      cx="32"
                      cy="32"
                      r={ringRadius}
                      stroke="#34d399"
                      strokeWidth="6"
                      strokeLinecap="round"
                      fill="none"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                      className="transition-all duration-500"
                    />
                  </svg>
                  <span className="absolute text-sm font-black text-white">{todayPercent}%</span>
                </div>

                <div>
                  <p className="text-[11px] uppercase tracking-wider font-bold text-emerald-300/90">
                    Today&apos;s Progress
                  </p>
                  <h2 className="text-xl sm:text-2xl font-black leading-tight mt-0.5">
                    {stats.doneToday} of {stats.total} completed
                  </h2>
                  <p className="text-xs text-slate-300 mt-0.5">
                    {stats.total > 0 && stats.doneToday === stats.total
                      ? 'All daily habits done!'
                      : `${Math.max(0, stats.total - stats.doneToday)} remaining today`}
                  </p>
                </div>
              </div>

              <div className="hidden sm:flex items-center gap-3">
                <div className="px-4 py-2.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 text-center">
                  <div className="flex items-center justify-center gap-1 text-lg font-black text-amber-300">
                    <FlameIcon className="w-4 h-4" />
                    {stats.avgStreak}d
                  </div>
                  <div className="text-[11px] text-slate-300 font-semibold">Avg Streak</div>
                </div>
                <div className="px-4 py-2.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 text-center">
                  <div className="flex items-center justify-center gap-1 text-lg font-black text-emerald-300">
                    <TrendingIcon className="w-4 h-4" />
                    {stats.avgConsistency}%
                  </div>
                  <div className="text-[11px] text-slate-300 font-semibold">Consistency</div>
                </div>
              </div>
            </div>

            {/* Mobile compact metrics row */}
            <div className="grid grid-cols-3 gap-2 mt-4 pt-3.5 border-t border-white/10 sm:hidden">
              <div className="text-center">
                <div className="text-sm font-black text-white">{stats.total}</div>
                <div className="text-[10px] text-slate-300 font-semibold">Habits</div>
              </div>
              <div className="text-center border-x border-white/10">
                <div className="text-sm font-black text-amber-300">{stats.avgStreak} days</div>
                <div className="text-[10px] text-slate-300 font-semibold">Avg Streak</div>
              </div>
              <div className="text-center">
                <div className="text-sm font-black text-emerald-300">{stats.avgConsistency}%</div>
                <div className="text-[10px] text-slate-300 font-semibold">Consistency</div>
              </div>
            </div>
          </motion.div>

          {/* Quick-Add Bar */}
          <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl p-3 sm:p-4 shadow-sm border border-slate-200/80 dark:border-slate-800 space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex-1 min-w-0">
                <HabitSuggestion
                  value={newHabit}
                  onChange={setNewHabit}
                  onSelect={handleAddHabit}
                />
              </div>
              <button
                type="button"
                onClick={() => setShowAddOptions((v) => !v)}
                className={`p-3.5 rounded-2xl border transition-colors flex-shrink-0 ${
                  showAddOptions
                    ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-600 dark:text-emerald-300'
                    : 'bg-slate-100 dark:bg-slate-800 border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
                title="Category & Reminder options"
                aria-label="Toggle habit options"
              >
                <SlidersIcon className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => handleAddHabit()}
                disabled={!newHabit.trim()}
                className="p-3.5 sm:px-5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold shadow-md shadow-emerald-500/20 transition-all disabled:opacity-50 active:scale-95 flex items-center justify-center gap-1.5 flex-shrink-0"
                aria-label="Add habit"
              >
                <PlusIcon className="w-5 h-5" />
                <span className="hidden sm:inline text-sm">Add Habit</span>
              </button>
            </div>

            {showAddOptions && (
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-white font-semibold text-xs sm:text-sm"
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
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-white font-semibold text-xs sm:text-sm"
                  title="Optional daily reminder time"
                  aria-label="Reminder time"
                />
              </div>
            )}
          </div>

          {/* Compact Filter & Sort Strip */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                {['all', 'pending', 'done'].map((status) => (
                  <button
                    key={status}
                    onClick={() => setStatusFilter(status)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                      statusFilter === status
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-sm'
                        : 'bg-white/90 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800'
                    }`}
                  >
                    {status === 'all' ? 'All' : status === 'pending' ? 'Pending' : 'Done Today'}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setShowFilters((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all flex-shrink-0 ${
                  showFilters || searchQuery || categoryFilter !== 'All'
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                    : 'bg-white/90 dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                <SearchIcon className="w-3.5 h-3.5" />
                <span>Filter</span>
              </button>
            </div>

            {showFilters && (
              <div className="bg-white/90 dark:bg-slate-900/90 rounded-2xl p-3 border border-slate-200/80 dark:border-slate-800 space-y-2.5">
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <SearchIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search habits..."
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                    />
                  </div>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-white text-xs font-bold"
                    aria-label="Sort habits"
                  >
                    <option value="streak">Sort: Streak</option>
                    <option value="consistency">Sort: Consistency</option>
                    <option value="recent">Sort: Recent</option>
                    <option value="name">Sort: Name</option>
                  </select>
                </div>

                <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                  {['All', ...HABIT_CATEGORIES].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setCategoryFilter(cat)}
                      className={`px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap transition-all ${
                        categoryFilter === cat
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Habits Grid */}
          {habitsLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
              {Array(4)
                .fill(0)
                .map((_, i) => (
                  <div
                    key={i}
                    className="bg-white/70 dark:bg-slate-900/60 p-5 rounded-3xl shadow-sm animate-pulse border border-slate-200/60 dark:border-slate-800"
                  >
                    <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded-lg w-3/4 mb-4" />
                    <div className="space-y-3">
                      <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/2" />
                      <div className="h-2 bg-slate-200 dark:bg-slate-800 rounded-full w-full" />
                      <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-2xl w-full mt-4" />
                    </div>
                  </div>
                ))}
            </div>
          ) : habits.length === 0 ? (
            <div className="text-center py-16 bg-white/75 dark:bg-slate-900/75 rounded-3xl border border-slate-200/80 dark:border-slate-800">
              <div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 flex items-center justify-center mb-4">
                <SparklesIcon className="w-7 h-7" />
              </div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2">
                Start Your First Streak
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
                Add a daily habit above and build momentum one check-in at a time.
              </p>
            </div>
          ) : filteredAndSortedHabits.length === 0 ? (
            <div className="text-center py-12 bg-white/75 dark:bg-slate-900/75 rounded-3xl border border-slate-200/80 dark:border-slate-800">
              <p className="text-base font-bold text-slate-700 dark:text-slate-300">
                No habits match your current filters.
              </p>
              <button
                onClick={() => {
                  setSearchQuery('')
                  setCategoryFilter('All')
                  setStatusFilter('all')
                }}
                className="mt-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <AnimatePresence>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                {filteredAndSortedHabits.map((habit) => (
                  <motion.div
                    key={habit._id}
                    layout
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.2 }}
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
