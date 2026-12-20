import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Navbar from '../components/Navbar'
import { getHabits, clearSessionStorage } from '../lib/api'
import { useToast } from '../components/ToastContext'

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
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-blue-50 to-purple-50 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950 flex items-center justify-center p-6">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-2xl animate-pulse w-full max-w-md">
            <div className="h-24 w-24 mx-auto bg-gray-200 dark:bg-slate-800 rounded-full mb-6" />
            <div className="space-y-4">
              <div className="h-6 bg-gray-200 dark:bg-slate-800 rounded-xl w-3/4 mx-auto" />
              <div className="h-5 bg-gray-200 dark:bg-slate-800 rounded-xl w-1/2 mx-auto" />
            </div>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-blue-50 to-purple-50 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950 p-4 md:p-8 transition-colors">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 dark:border-slate-800 p-6 sm:p-10">
            <div className="text-center mb-10">
              <label className={editMode ? 'cursor-pointer' : ''}>
                <div
                  className={`w-28 h-28 mx-auto mb-5 shadow-xl border-4 border-white dark:border-slate-800 rounded-full flex items-center justify-center relative overflow-hidden group ${
                    editMode ? 'ring-4 ring-blue-300 dark:ring-blue-700' : ''
                  }`}
                >
                  {formData.profileImage ? (
                    <img src={formData.profileImage} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center text-white text-4xl font-bold">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  {editMode && (
                    <div className="absolute inset-0 bg-black/45 flex flex-col items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity text-white text-xs font-bold gap-0.5">
                      <span className="text-base">📷</span>
                      <span>Change Photo</span>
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

              <h1 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white mb-2">
                {editMode ? (
                  <input
                    value={formData.name}
                    onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                    className="bg-transparent text-3xl sm:text-4xl font-black text-center border-b-2 border-indigo-400 pb-1 w-full outline-none dark:text-white"
                    placeholder="Your name"
                  />
                ) : (
                  user.name
                )}
              </h1>
              <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 font-medium">
                {user.provider} Account • {user.age ? `Age ${user.age} • ` : ''}
                {user.height} • {user.weight}
              </p>

              {editMode && (
                <div className="mt-5 flex gap-3 justify-center">
                  <button
                    onClick={handleSave}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-xl font-bold shadow-md transition-all"
                  >
                    💾 Save Changes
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
                    className="bg-gray-500 hover:bg-gray-600 text-white px-5 py-2.5 rounded-xl font-semibold shadow-md transition-all"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>

            {!editMode ? (
              <div className="grid grid-cols-3 gap-2.5 sm:gap-4 mb-8">
                <div className="bg-emerald-50 dark:bg-emerald-950/50 p-3.5 sm:p-6 rounded-2xl border border-emerald-200 dark:border-emerald-800/60 text-center">
                  <div className="text-2xl sm:text-3xl mb-1 sm:mb-2">📊</div>
                  <h3 className="text-2xl sm:text-3xl font-black text-emerald-700 dark:text-emerald-300">{user.totalHabits}</h3>
                  <p className="text-emerald-600 dark:text-emerald-400 font-semibold text-xs sm:text-sm">Total Habits</p>
                </div>
                <div className="bg-orange-50 dark:bg-orange-950/50 p-3.5 sm:p-6 rounded-2xl border border-orange-200 dark:border-orange-800/60 text-center">
                  <div className="text-2xl sm:text-3xl mb-1 sm:mb-2">🔥</div>
                  <h3 className="text-2xl sm:text-3xl font-black text-orange-700 dark:text-orange-300">{user.longestStreak}</h3>
                  <p className="text-orange-600 dark:text-orange-400 font-semibold text-xs sm:text-sm">Best Streak</p>
                </div>
                <div className="bg-blue-50 dark:bg-blue-950/50 p-3.5 sm:p-6 rounded-2xl border border-blue-200 dark:border-blue-800/60 text-center">
                  <div className="text-2xl sm:text-3xl mb-1 sm:mb-2">📈</div>
                  <h3 className="text-2xl sm:text-3xl font-black text-blue-700 dark:text-blue-300">{user.avgConsistency}%</h3>
                  <p className="text-blue-600 dark:text-blue-400 font-semibold text-xs sm:text-sm">Consistency</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                <div className="p-4 rounded-2xl border border-gray-200 dark:border-slate-700">
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    value={formData.dob}
                    onChange={(e) => {
                      const dob = e.target.value
                      setFormData((prev) => ({ ...prev, dob, age: computeAge(dob) }))
                    }}
                    className="w-full p-2.5 border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 dark:text-white rounded-xl"
                  />
                </div>
                <div className="p-4 rounded-2xl border border-gray-200 dark:border-slate-700">
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">
                    Age (auto-calculated)
                  </label>
                  <input
                    type="text"
                    value={formData.age}
                    readOnly
                    className="w-full p-2.5 border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50 dark:text-gray-300 rounded-xl"
                  />
                </div>
                <div className="p-4 rounded-2xl border border-gray-200 dark:border-slate-700">
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">
                    Height
                  </label>
                  <input
                    type="text"
                    value={formData.height}
                    onChange={(e) => setFormData((prev) => ({ ...prev, height: e.target.value }))}
                    className="w-full p-2.5 border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 dark:text-white rounded-xl"
                    placeholder="175cm"
                  />
                </div>
                <div className="p-4 rounded-2xl border border-gray-200 dark:border-slate-700">
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">
                    Weight
                  </label>
                  <input
                    type="text"
                    value={formData.weight}
                    onChange={(e) => setFormData((prev) => ({ ...prev, weight: e.target.value }))}
                    className="w-full p-2.5 border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 dark:text-white rounded-xl"
                    placeholder="70kg"
                  />
                </div>
              </div>
            )}

            {!editMode && (
              <div className="flex justify-center mb-6">
                <button
                  onClick={() => setEditMode(true)}
                  className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white px-8 py-3 rounded-2xl font-bold shadow-lg transition-all text-base flex items-center gap-2"
                >
                  ✏️ Edit Profile
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              <button
                onClick={() => router.push('/dashboard')}
                className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold py-3.5 px-6 rounded-2xl shadow-md transition-all flex items-center justify-center gap-2"
              >
                📊 Personal Dashboard
              </button>
              <button
                onClick={() => router.push('/family')}
                className="bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white font-bold py-3.5 px-6 rounded-2xl shadow-md transition-all flex items-center justify-center gap-2"
              >
                👨‍👩‍👧‍👦 Family Dashboard
              </button>
            </div>

            <button
              onClick={handleLogout}
              className="w-full bg-gray-600 hover:bg-gray-700 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold py-3.5 px-6 rounded-2xl shadow-md transition-all"
            >
              🚪 Logout
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
