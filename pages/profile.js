import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Navbar from '../components/Navbar'
import { getHabits, clearSessionStorage } from '../lib/api'
import { useToast } from '../components/ToastContext'
import {
  CameraIcon,
  EditIcon,
  FlameIcon,
  TrendingIcon,
  CheckIcon,
  LeafIcon,
  UsersIcon,
  LogOutIcon,
  SunIcon,
  MoonIcon,
  RotateCcwIcon,
} from '../components/AppIcons'

function computeAge(dobStr) {
  if (!dobStr) return ''
  const birth = new Date(dobStr)
  if (Number.isNaN(birth.getTime())) return ''
  const today = new Date()
  let age = today.getFullYear() - birth.getFullYear()
  const monthDiff = today.getMonth() - birth.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--
  }
  return age >= 0 ? String(age) : ''
}

export default function Profile() {
  const { showToast } = useToast()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editMode, setEditMode] = useState(false)
  const [dark, setDark] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    dob: '',
    age: '',
    height: '',
    weight: '',
    profileImage: '',
  })
  const router = useRouter()

  useEffect(() => {
    const syncTheme = () => setDark(document.documentElement.classList.contains('dark'))
    syncTheme()
    window.addEventListener('themechange', syncTheme)
    return () => window.removeEventListener('themechange', syncTheme)
  }, [])

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      router.replace('/')
      return
    }

    const provider = localStorage.getItem('provider') || 'email'
    const name = localStorage.getItem('name') || 'User'
    const dob = localStorage.getItem('dob') || '1998-01-01'
    const height = localStorage.getItem('height') || '175cm'
    const weight = localStorage.getItem('weight') || '70kg'
    const profileImage = localStorage.getItem('profileImage') || ''
    const calculatedAge = computeAge(dob)

    const loadProfileStats = async () => {
      let totalHabits = 0
      let longestStreak = 0
      let avgConsistency = 0

      try {
        const [personal, family] = await Promise.all([getHabits(false), getHabits(true)])
        const all = [...personal, ...family]
        totalHabits = all.length
        if (all.length > 0) {
          longestStreak = Math.max(...all.map((h) => h.streak || 0))
          avgConsistency = Math.round(
            all.reduce((sum, h) => sum + (h.consistency || 0), 0) / all.length
          )
        }
      } catch (err) {
        if (err.status === 401) {
          router.replace('/')
          return
        }
      }

      setUser({
        name,
        dob,
        age: calculatedAge,
        height,
        weight,
        provider: provider === 'google' ? 'Google' : provider === 'otp' ? 'Email OTP' : 'Email',
        joined: localStorage.getItem('joinedDate') || new Date().toLocaleDateString(),
        totalHabits,
        longestStreak,
        avgConsistency,
      })

      setFormData({
        name,
        dob,
        age: calculatedAge,
        height,
        weight,
        profileImage,
      })

      setLoading(false)
    }

    loadProfileStats()
  }, [router])

  const handleLogout = () => {
    clearSessionStorage()
    router.push('/')
  }

  const handleToggleDark = () => {
    const nextDark = !dark
    setDark(nextDark)
    if (nextDark) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
    window.dispatchEvent(new Event('themechange'))
  }

  const handleResetDemoData = () => {
    if (!confirm('Reset all locally stored habits back to the default demo set?')) return
    localStorage.removeItem('habit_tracker_local_db_v1')
    showToast('Local habit data reset to demo defaults', 'info')
    router.push('/dashboard')
  }

  const handleSave = () => {
    const calculatedAge = computeAge(formData.dob)
    const cleanName = formData.name.trim() || 'User'

    localStorage.setItem('name', cleanName)
    localStorage.setItem('dob', formData.dob)
    localStorage.setItem('age', calculatedAge)
    localStorage.setItem('height', formData.height)
    localStorage.setItem('weight', formData.weight)
    if (formData.profileImage) {
      localStorage.setItem('profileImage', formData.profileImage)
    } else {
      localStorage.removeItem('profileImage')
    }

    window.dispatchEvent(new Event('storage'))

    setUser((prev) => ({
      ...prev,
      name: cleanName,
      dob: formData.dob,
      age: calculatedAge,
      height: formData.height,
      weight: formData.weight,
    }))
    setFormData((prev) => ({ ...prev, name: cleanName, age: calculatedAge }))
    setEditMode(false)
    showToast('Profile saved!', 'success')
  }

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file', 'error')
      return
    }
    if (file.size > 1024 * 1024) {
      showToast('Image must be smaller than 1 MB', 'error')
      return
    }
    const reader = new FileReader()
    reader.onload = (ev) => setFormData((prev) => ({ ...prev, profileImage: ev.target.result }))
    reader.readAsDataURL(file)
  }

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-[100dvh] bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-xl animate-pulse w-full max-w-md border border-slate-200/70 dark:border-slate-800">
            <div className="h-24 w-24 mx-auto bg-slate-200 dark:bg-slate-800 rounded-full mb-6" />
            <div className="space-y-4">
              <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-xl w-3/4 mx-auto" />
              <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded-xl w-1/2 mx-auto" />
            </div>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <Navbar />
      <div className="min-h-[100dvh] bg-gradient-to-br from-slate-50 via-indigo-50/40 to-purple-50/50 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950/20 px-4 py-5 sm:p-6 md:p-8 transition-colors">
        <div className="max-w-2xl mx-auto space-y-4">
          <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-3xl shadow-sm border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8">
            <div className="text-center mb-6">
              <label className={editMode ? 'cursor-pointer inline-block' : 'inline-block'}>
                <div
                  className={`w-24 h-24 sm:w-28 sm:h-28 mx-auto mb-4 shadow-xl border-4 border-white dark:border-slate-800 rounded-full flex items-center justify-center relative overflow-hidden group ${
                    editMode ? 'ring-4 ring-indigo-300 dark:ring-indigo-700' : ''
                  }`}
                >
                  {formData.profileImage ? (
                    <img src={formData.profileImage} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-indigo-500 via-purple-500 to-indigo-600 flex items-center justify-center text-white text-3xl sm:text-4xl font-black">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  {editMode && (
                    <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white text-xs font-bold gap-1">
                      <CameraIcon className="w-5 h-5" />
                      <span>Photo</span>
                    </div>
                  )}
                </div>
                {editMode && (
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={handleImageUpload}
                  />
                )}
              </label>

              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mb-1">
                {editMode ? (
                  <input
                    value={formData.name}
                    onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                    className="bg-transparent text-2xl sm:text-3xl font-black text-center border-b-2 border-indigo-400 pb-1 w-full outline-none dark:text-white"
                    placeholder="Your name"
                  />
                ) : (
                  user.name
                )}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">
                {user.provider} Account • {user.age ? `Age ${user.age} • ` : ''}
                {user.height} • {user.weight}
              </p>

              {editMode && (
                <div className="mt-4 flex gap-2.5 justify-center">
                  <button
                    onClick={handleSave}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-bold shadow-md transition-all text-sm"
                  >
                    Save Changes
                  </button>
                  <button
                    onClick={() => {
                      setFormData({
                        name: user.name,
                        dob: user.dob,
                        age: user.age,
                        height: user.height,
                        weight: user.weight,
                        profileImage: localStorage.getItem('profileImage') || '',
                      })
                      setEditMode(false)
                    }}
                    className="bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 px-4 py-2.5 rounded-xl font-semibold transition-all text-sm"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>

            {!editMode ? (
              <div className="grid grid-cols-3 gap-2.5 sm:gap-4 mb-6">
                <div className="bg-emerald-500/10 dark:bg-emerald-500/10 p-3.5 sm:p-5 rounded-2xl border border-emerald-500/20 text-center">
                  <div className="flex justify-center text-emerald-600 dark:text-emerald-400 mb-1.5">
                    <CheckIcon className="w-5 h-5" />
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-black text-emerald-700 dark:text-emerald-300">
                    {user.totalHabits}
                  </h3>
                  <p className="text-emerald-700/80 dark:text-emerald-400 font-semibold text-xs">Total Habits</p>
                </div>
                <div className="bg-orange-500/10 dark:bg-orange-500/10 p-3.5 sm:p-5 rounded-2xl border border-orange-500/20 text-center">
                  <div className="flex justify-center text-orange-500 mb-1.5">
                    <FlameIcon className="w-5 h-5" />
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-black text-orange-600 dark:text-orange-300">
                    {user.longestStreak}
                  </h3>
                  <p className="text-orange-700/80 dark:text-orange-400 font-semibold text-xs">Best Streak</p>
                </div>
                <div className="bg-indigo-500/10 dark:bg-indigo-500/10 p-3.5 sm:p-5 rounded-2xl border border-indigo-500/20 text-center">
                  <div className="flex justify-center text-indigo-600 dark:text-indigo-400 mb-1.5">
                    <TrendingIcon className="w-5 h-5" />
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-black text-indigo-700 dark:text-indigo-300">
                    {user.avgConsistency}%
                  </h3>
                  <p className="text-indigo-700/80 dark:text-indigo-400 font-semibold text-xs">Consistency</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700">
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    value={formData.dob}
                    onChange={(e) => {
                      const dob = e.target.value
                      setFormData((prev) => ({ ...prev, dob, age: computeAge(dob) }))
                    }}
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 dark:text-white rounded-xl text-sm"
                  />
                </div>
                <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700">
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    Age (auto-calculated)
                  </label>
                  <input
                    type="text"
                    value={formData.age}
                    readOnly
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/50 dark:text-slate-300 rounded-xl text-sm"
                  />
                </div>
                <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700">
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    Height
                  </label>
                  <input
                    type="text"
                    value={formData.height}
                    onChange={(e) => setFormData((prev) => ({ ...prev, height: e.target.value }))}
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 dark:text-white rounded-xl text-sm"
                    placeholder="175cm"
                  />
                </div>
                <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700">
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    Weight
                  </label>
                  <input
                    type="text"
                    value={formData.weight}
                    onChange={(e) => setFormData((prev) => ({ ...prev, weight: e.target.value }))}
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 dark:text-white rounded-xl text-sm"
                    placeholder="70kg"
                  />
                </div>
              </div>
            )}

            {!editMode && (
              <button
                onClick={() => setEditMode(true)}
                className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white py-3 px-6 rounded-2xl font-bold shadow-md shadow-indigo-500/20 transition-all text-sm flex items-center justify-center gap-2 mb-4 active:scale-[0.98]"
              >
                <EditIcon className="w-4 h-4" /> Edit Profile
              </button>
            )}

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => router.push('/dashboard')}
                className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 font-bold py-3 px-4 rounded-2xl transition-all flex items-center justify-center gap-2 text-xs sm:text-sm"
              >
                <LeafIcon className="w-4 h-4" /> Personal
              </button>
              <button
                onClick={() => router.push('/family')}
                className="bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/25 font-bold py-3 px-4 rounded-2xl transition-all flex items-center justify-center gap-2 text-xs sm:text-sm"
              >
                <UsersIcon className="w-4 h-4" /> Family
              </button>
            </div>
          </div>

          {/* App Preferences Card */}
          <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-3xl shadow-sm border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 space-y-3">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-1">
              App Preferences
            </h2>
            <button
              onClick={handleToggleDark}
              className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <span className="flex items-center gap-3 text-sm font-bold text-slate-800 dark:text-white">
                {dark ? <MoonIcon className="w-4 h-4 text-amber-400" /> : <SunIcon className="w-4 h-4 text-amber-500" />}
                Appearance
              </span>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-200/80 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
                {dark ? 'Dark' : 'Light'}
              </span>
            </button>
            <button
              onClick={handleResetDemoData}
              className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <span className="flex items-center gap-3 text-sm font-bold text-slate-800 dark:text-white">
                <RotateCcwIcon className="w-4 h-4 text-indigo-500" />
                Reset Demo Habits
              </span>
              <span className="text-xs font-semibold text-slate-400">Restore defaults</span>
            </button>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 font-bold text-sm transition-colors"
            >
              <LogOutIcon className="w-4 h-4" /> Logout
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
