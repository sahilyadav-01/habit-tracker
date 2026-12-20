import React, { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/router'
import HabitCard from '../components/HabitCard'
import ReminderPopup from '../components/ReminderPopup'
import HabitSuggestion from '../components/HabitSuggestion'
import Navbar from '../components/Navbar'
import { useToast } from '../components/ToastContext'
import { getHabits, createHabit, completeHabit, deleteHabit, updateHabit } from '../lib/api'
import { HABIT_CATEGORIES } from '../lib/validation'
import { PlusIcon, SlidersIcon, SearchIcon, UsersIcon, TrendingIcon } from '../components/AppIcons'

export default function FamilyDashboard() {
  const router = useRouter()
  const { showToast } = useToast()
  const [habits, setHabits] = useState([])
  const [newHabit, setNewHabit] = useState('')
  const [newCategory, setNewCategory] = useState('Family')
  const [membersInput, setMembersInput] = useState('Mom, Dad, Sahil')
  const [showAddOptions, setShowAddOptions] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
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
      setShowAddOptions(false)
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

  const todayPercent = familyStats.total ? Math.round((familyStats.doneToday / familyStats.total) * 100) : 0
  const ringRadius = 26
  const ringCircumference = 2 * Math.PI * ringRadius
  const ringOffset = ringCircumference - (todayPercent / 100) * ringCircumference

  return (
    <>
      <Navbar />
      <ReminderPopup habits={habits} onDismiss={handleCompleteHabit} theme="family" />
      <div className="min-h-[100dvh] bg-gradient-to-br from-slate-50 via-rose-50/40 to-pink-50/60 dark:from-slate-950 dark:via-slate-900 dark:to-rose-950/20 px-4 py-4 sm:p-6 md:p-8 transition-colors">
        <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6">
          {/* Compact Family Hero Card */}
          <div className="rounded-3xl p-5 sm:p-6 bg-gradient-to-br from-slate-900 via-rose-950 to-pink-900 text-white shadow-xl shadow-rose-950/15 border border-rose-500/20">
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
                      stroke="#fb7185"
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
                  <p className="text-[11px] uppercase tracking-wider font-bold text-rose-300/90">
                    Family Circle
                  </p>
                  <h2 className="text-xl sm:text-2xl font-black leading-tight mt-0.5">
                    {familyStats.doneToday} of {familyStats.total} shared routines
                  </h2>
                  <p className="text-xs text-slate-300 mt-0.5">
                    {familyStats.memberCount} active family members
                  </p>
                </div>
              </div>

              <div className="hidden sm:flex items-center gap-3">
                <div className="px-4 py-2.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 text-center">
                  <div className="flex items-center justify-center gap-1 text-lg font-black text-rose-300">
                    <UsersIcon className="w-4 h-4" />
                    {familyStats.memberCount}
                  </div>
                  <div className="text-[11px] text-slate-300 font-semibold">Members</div>
                </div>
                <div className="px-4 py-2.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 text-center">
                  <div className="flex items-center justify-center gap-1 text-lg font-black text-emerald-300">
                    <TrendingIcon className="w-4 h-4" />
                    {familyStats.avgConsistency}%
                  </div>
                  <div className="text-[11px] text-slate-300 font-semibold">Consistency</div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 mt-4 pt-3.5 border-t border-white/10 sm:hidden">
              <div className="text-center">
                <div className="text-sm font-black text-white">{familyStats.total}</div>
                <div className="text-[10px] text-slate-300 font-semibold">Habits</div>
              </div>
              <div className="text-center border-x border-white/10">
                <div className="text-sm font-black text-rose-300">{familyStats.memberCount}</div>
                <div className="text-[10px] text-slate-300 font-semibold">Members</div>
              </div>
              <div className="text-center">
                <div className="text-sm font-black text-emerald-300">{familyStats.avgConsistency}%</div>
                <div className="text-[10px] text-slate-300 font-semibold">Consistency</div>
              </div>
            </div>
          </div>

          {/* Quick-Add Family Habit Bar */}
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
                    ? 'bg-rose-500/10 border-rose-500/40 text-rose-600 dark:text-rose-300'
                    : 'bg-slate-100 dark:bg-slate-800 border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
                title="Members & Category"
                aria-label="Toggle family options"
              >
                <SlidersIcon className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => handleAddHabit()}
                disabled={!newHabit.trim()}
                className="p-3.5 sm:px-5 rounded-2xl bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white font-bold shadow-md shadow-rose-500/20 transition-all disabled:opacity-50 active:scale-95 flex items-center justify-center gap-1.5 flex-shrink-0"
                aria-label="Add family habit"
              >
                <PlusIcon className="w-5 h-5" />
                <span className="hidden sm:inline text-sm">Add Family Habit</span>
              </button>
            </div>

            {showAddOptions && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <input
                  type="text"
                  value={membersInput}
                  onChange={(e) => setMembersInput(e.target.value)}
                  placeholder="Members (e.g. Mom, Dad, Sahil)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-white text-xs sm:text-sm font-medium"
                  title="Comma-separated family member names"
                />
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-white font-semibold text-xs sm:text-sm"
                >
                  {HABIT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Compact Sort & Search Strip */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 min-w-0 flex-1">
                {['streak', 'consistency', 'members', 'name'].map((option) => (
                  <button
                    key={option}
                    onClick={() => setSortBy(option)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap capitalize ${
                      sortBy === option
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-sm'
                        : 'bg-white/90 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setShowFilters((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all flex-shrink-0 ${
                  showFilters || searchQuery
                    ? 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
                    : 'bg-white/90 dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                <SearchIcon className="w-3.5 h-3.5" />
                <span>Search</span>
              </button>
            </div>

            {showFilters && (
              <div className="relative">
                <SearchIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search family habits..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900 text-slate-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"
                />
              </div>
            )}
          </div>

          {/* Habits Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {Array(3)
                .fill(0)
                .map((_, i) => (
                  <div
                    key={i}
                    className="bg-white/70 dark:bg-slate-900/60 p-5 rounded-3xl shadow-sm animate-pulse border border-slate-200/60 dark:border-slate-800"
                  >
                    <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded-lg w-3/4 mb-4" />
                    <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/2 mb-3" />
                    <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-2xl w-full" />
                  </div>
                ))}
            </div>
          ) : filteredAndSortedHabits.length === 0 ? (
            <div className="text-center py-16 bg-white/75 dark:bg-slate-900/75 rounded-3xl border border-slate-200/80 dark:border-slate-800">
              <div className="mx-auto w-14 h-14 rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-300 flex items-center justify-center mb-4">
                <UsersIcon className="w-7 h-7" />
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-1.5">
                No family habits yet
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Create a shared routine above to track progress together.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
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
