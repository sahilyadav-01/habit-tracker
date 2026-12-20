import { useRouter } from 'next/router'
import { useState, useEffect } from 'react'
import { clearSessionStorage } from '../lib/api'

export default function Navbar() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [dark, setDark] = useState(false)
  const [installPrompt, setInstallPrompt] = useState(null)

  useEffect(() => {
    const updateUser = () => {
      const name = localStorage.getItem('name') || 'User'
      const profileImage = localStorage.getItem('profileImage')
      const phone = localStorage.getItem('phone') || ''

      setUser({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        profileImage,
        phone,
      })
    }
    updateUser()
    setDark(document.documentElement.classList.contains('dark'))
    window.addEventListener('storage', updateUser)

    const onBeforeInstallPrompt = (e) => {
      e.preventDefault()
      setInstallPrompt(e)
    }
    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt)

    return () => {
      window.removeEventListener('storage', updateUser)
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt)
    }
  }, [])

  const handleInstallApp = async () => {
    if (!installPrompt) return
    installPrompt.prompt()
    await installPrompt.userChoice
    setInstallPrompt(null)
  }

  const toggleDarkMode = () => {
    const nextDark = !dark
    setDark(nextDark)
    if (nextDark) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
  }

  const handleLogout = () => {
    clearSessionStorage()
    router.push('/')
  }

  const getPageTitle = () => {
    if (router.pathname === '/dashboard') return 'Personal'
    if (router.pathname === '/family') return 'Family'
    if (router.pathname === '/profile') return 'Profile'
    return 'Dashboard'
  }

  const navButtonClass = (active, activeColor) =>
    `px-4 py-2.5 rounded-xl font-semibold transition-all duration-200 text-xs sm:text-sm flex items-center justify-center gap-1.5 active:scale-95 whitespace-nowrap ${
      active
        ? `${activeColor} text-white shadow-md ring-2 ring-offset-1 ring-white/40`
        : 'bg-gray-100 hover:bg-gray-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-gray-700 dark:text-gray-200'
    }`

  const mobileTabClass = (active, activeColors) =>
    `flex flex-col items-center justify-center gap-1 py-1.5 px-3 rounded-2xl text-[11px] font-bold transition-all active:scale-95 ${
      active ? activeColors : 'text-gray-500 dark:text-gray-400'
    }`

  return (
    <>
      <nav className="safe-top bg-white/90 dark:bg-slate-900/90 backdrop-blur-md shadow-sm border-b border-gray-200/70 dark:border-slate-800 sticky top-0 z-50 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 sm:py-3">
          <div className="flex items-center justify-between gap-3">
            {/* Left: Avatar + Title */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => router.push('/profile')}
                className="w-10 h-10 sm:w-11 sm:h-11 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl cursor-pointer shadow-md hover:shadow-lg active:scale-95 transition-all duration-200 flex items-center justify-center p-0.5 flex-shrink-0 overflow-hidden"
                title="View Profile"
              >
                {user?.profileImage ? (
                  <img
                    src={user.profileImage}
                    alt="Profile"
                    className="w-full h-full object-cover rounded-xl"
                  />
                ) : (
                  <span className="text-base sm:text-lg font-bold text-white leading-none">
                    {user?.name?.charAt(0) || 'U'}
                  </span>
                )}
              </button>

              <div className="min-w-0">
                <h1 className="text-base sm:text-xl font-bold text-gray-900 dark:text-white truncate">
                  {user?.name || 'User'}&apos;s Habits
                </h1>
                <p className="text-[11px] sm:text-xs text-gray-500 dark:text-gray-400 font-medium">
                  {getPageTitle()} Dashboard
                </p>
              </div>
            </div>

            {/* Desktop Actions */}
            <div className="hidden md:flex items-center gap-2.5">
              <button
                onClick={() => router.push('/dashboard')}
                className={navButtonClass(router.pathname === '/dashboard', 'bg-emerald-600 hover:bg-emerald-700')}
              >
                <span>🌿</span> Personal
              </button>
              <button
                onClick={() => router.push('/family')}
                className={navButtonClass(router.pathname === '/family', 'bg-pink-600 hover:bg-pink-700')}
              >
                <span>👨‍👩‍👧‍👦</span> Family
              </button>
              <button
                onClick={() => router.push('/profile')}
                className={navButtonClass(router.pathname === '/profile', 'bg-indigo-600 hover:bg-indigo-700')}
              >
                <span>👤</span> Profile
              </button>

              {installPrompt && (
                <button
                  onClick={handleInstallApp}
                  className="px-3.5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-sm transition-all text-xs sm:text-sm flex items-center gap-1.5 active:scale-95"
                >
                  <span>📲</span> Install App
                </button>
              )}

              <button
                onClick={toggleDarkMode}
                className="p-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-gray-700 dark:text-amber-300 transition-colors"
                aria-label="Toggle dark mode"
                title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {dark ? '☀️' : '🌙'}
              </button>

              <button
                onClick={handleLogout}
                className="px-4 py-2.5 bg-gray-700 hover:bg-gray-800 dark:bg-slate-700 dark:hover:bg-slate-600 text-white font-semibold rounded-xl shadow-sm transition-all text-xs sm:text-sm flex items-center gap-1.5 active:scale-95"
              >
                <span>🚪</span> Logout
              </button>
            </div>

            {/* Mobile Top App Bar Actions */}
            <div className="flex md:hidden items-center gap-2 flex-shrink-0">
              {installPrompt && (
                <button
                  onClick={handleInstallApp}
                  className="px-2.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold active:scale-95"
                  aria-label="Install app"
                >
                  📲 Install
                </button>
              )}
              <button
                onClick={toggleDarkMode}
                className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-amber-300 flex items-center justify-center active:scale-95"
                aria-label="Toggle dark mode"
              >
                {dark ? '☀️' : '🌙'}
              </button>
              <button
                onClick={handleLogout}
                className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-200 flex items-center justify-center active:scale-95"
                aria-label="Logout"
                title="Logout"
              >
                🚪
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Native-Style Bottom Tab Bar */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-50 safe-bottom bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-t border-gray-200/80 dark:border-slate-800 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
        <div className="grid grid-cols-3 items-center h-16 px-2">
          <button
            onClick={() => router.push('/dashboard')}
            className={mobileTabClass(
              router.pathname === '/dashboard',
              'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60'
            )}
          >
            <span className="text-lg leading-none">🌿</span>
            <span>Personal</span>
          </button>
          <button
            onClick={() => router.push('/family')}
            className={mobileTabClass(
              router.pathname === '/family',
              'text-pink-700 dark:text-pink-300 bg-pink-50 dark:bg-pink-950/60'
            )}
          >
            <span className="text-lg leading-none">👨‍👩‍👧‍👦</span>
            <span>Family</span>
          </button>
          <button
            onClick={() => router.push('/profile')}
            className={mobileTabClass(
              router.pathname === '/profile',
              'text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60'
            )}
          >
            <span className="text-lg leading-none">👤</span>
            <span>Profile</span>
          </button>
        </div>
      </div>
    </>
  )
}
