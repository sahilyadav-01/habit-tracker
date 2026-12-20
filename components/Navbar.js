import { useRouter } from 'next/router'
import { useState, useEffect } from 'react'
import { clearSessionStorage } from '../lib/api'
import { LeafIcon, UsersIcon, UserIcon, SunIcon, MoonIcon, LogOutIcon } from './AppIcons'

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
    window.dispatchEvent(new Event('themechange'))
  }

  const handleLogout = () => {
    clearSessionStorage()
    router.push('/')
  }

  const getPageSubtitle = () => {
    if (router.pathname === '/dashboard') return 'Personal Habits'
    if (router.pathname === '/family') return 'Family Circle'
    if (router.pathname === '/profile') return 'Account & Stats'
    return 'Daily Tracker'
  }

  const navButtonClass = (active, activeColor) =>
    `px-4 py-2 rounded-xl font-semibold transition-all duration-200 text-xs sm:text-sm flex items-center justify-center gap-2 active:scale-95 whitespace-nowrap ${
      active
        ? `${activeColor} text-white shadow-md`
        : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
    }`

  const mobileTabClass = (active, activeColors) =>
    `flex flex-col items-center justify-center gap-1 py-1.5 px-3 rounded-2xl text-[11px] font-bold transition-all active:scale-95 ${
      active ? activeColors : 'text-slate-400 dark:text-slate-500'
    }`

  return (
    <>
      <nav className="safe-top bg-white/85 dark:bg-slate-950/85 backdrop-blur-xl border-b border-slate-200/70 dark:border-slate-800/80 sticky top-0 z-50 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 sm:py-3">
          <div className="flex items-center justify-between gap-3">
            {/* Left: Avatar + Greeting */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => router.push('/profile')}
                className="w-10 h-10 sm:w-11 sm:h-11 bg-gradient-to-br from-indigo-500 via-purple-500 to-emerald-500 rounded-2xl cursor-pointer shadow-md shadow-indigo-500/20 hover:shadow-lg active:scale-95 transition-all duration-200 flex items-center justify-center p-0.5 flex-shrink-0 overflow-hidden"
                title="View Profile"
              >
                {user?.profileImage ? (
                  <img
                    src={user.profileImage}
                    alt="Profile"
                    className="w-full h-full object-cover rounded-[14px]"
                  />
                ) : (
                  <div className="w-full h-full rounded-[14px] bg-slate-900/20 flex items-center justify-center">
                    <span className="text-base sm:text-lg font-extrabold text-white leading-none">
                      {user?.name?.charAt(0) || 'U'}
                    </span>
                  </div>
                )}
              </button>

              <div className="min-w-0">
                <h1 className="text-[15px] sm:text-lg font-extrabold tracking-tight text-slate-900 dark:text-white truncate">
                  {user?.name || 'User'}&apos;s Habits
                </h1>
                <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-medium">
                  {getPageSubtitle()}
                </p>
              </div>
            </div>

            {/* Desktop Actions */}
            <div className="hidden md:flex items-center gap-2">
              <button
                onClick={() => router.push('/dashboard')}
                className={navButtonClass(
                  router.pathname === '/dashboard',
                  'bg-gradient-to-r from-emerald-500 to-teal-600'
                )}
              >
                <LeafIcon className="w-4 h-4" /> Personal
              </button>
              <button
                onClick={() => router.push('/family')}
                className={navButtonClass(
                  router.pathname === '/family',
                  'bg-gradient-to-r from-rose-500 to-pink-600'
                )}
              >
                <UsersIcon className="w-4 h-4" /> Family
              </button>
              <button
                onClick={() => router.push('/profile')}
                className={navButtonClass(
                  router.pathname === '/profile',
                  'bg-gradient-to-r from-indigo-500 to-purple-600'
                )}
              >
                <UserIcon className="w-4 h-4" /> Profile
              </button>

              {installPrompt && (
                <button
                  onClick={handleInstallApp}
                  className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-sm transition-all text-xs sm:text-sm active:scale-95"
                >
                  Install App
                </button>
              )}

              <button
                onClick={toggleDarkMode}
                className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-amber-300 transition-colors"
                aria-label="Toggle dark mode"
                title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {dark ? <SunIcon className="w-4 h-4" /> : <MoonIcon className="w-4 h-4" />}
              </button>

              <button
                onClick={handleLogout}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white font-semibold rounded-xl shadow-sm transition-all text-xs sm:text-sm flex items-center gap-1.5 active:scale-95"
              >
                <LogOutIcon className="w-4 h-4" /> Logout
              </button>
            </div>

            {/* Mobile Top App Bar Actions */}
            <div className="flex md:hidden items-center gap-2 flex-shrink-0">
              {installPrompt && (
                <button
                  onClick={handleInstallApp}
                  className="px-2.5 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold active:scale-95"
                  aria-label="Install app"
                >
                  Install
                </button>
              )}
              <button
                onClick={toggleDarkMode}
                className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-700/70 text-slate-700 dark:text-amber-300 flex items-center justify-center active:scale-95 transition-colors"
                aria-label="Toggle dark mode"
              >
                {dark ? <SunIcon className="w-4 h-4" /> : <MoonIcon className="w-4 h-4" />}
              </button>
              <button
                onClick={handleLogout}
                className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-700/70 text-slate-600 dark:text-slate-300 flex items-center justify-center active:scale-95 transition-colors"
                aria-label="Logout"
                title="Logout"
              >
                <LogOutIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Native-Style Floating Bottom Tab Bar */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-50 safe-bottom bg-white/90 dark:bg-slate-950/90 backdrop-blur-xl border-t border-slate-200/80 dark:border-slate-800/80 shadow-[0_-8px_30px_rgba(15,23,42,0.08)]">
        <div className="grid grid-cols-3 items-center h-16 px-3 gap-1">
          <button
            onClick={() => router.push('/dashboard')}
            className={mobileTabClass(
              router.pathname === '/dashboard',
              'text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 dark:bg-emerald-400/15'
            )}
          >
            <LeafIcon className="w-5 h-5" />
            <span>Personal</span>
          </button>
          <button
            onClick={() => router.push('/family')}
            className={mobileTabClass(
              router.pathname === '/family',
              'text-rose-700 dark:text-rose-300 bg-rose-500/10 dark:bg-rose-400/15'
            )}
          >
            <UsersIcon className="w-5 h-5" />
            <span>Family</span>
          </button>
          <button
            onClick={() => router.push('/profile')}
            className={mobileTabClass(
              router.pathname === '/profile',
              'text-indigo-700 dark:text-indigo-300 bg-indigo-500/10 dark:bg-indigo-400/15'
            )}
          >
            <UserIcon className="w-5 h-5" />
            <span>Profile</span>
          </button>
        </div>
      </div>
    </>
  )
}
