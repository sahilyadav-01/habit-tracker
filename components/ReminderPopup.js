import { useState, useEffect } from 'react'

export default function ReminderPopup({ habits = [], onDismiss, theme = 'personal' }) {
  const [show, setShow] = useState(false)
  const [currentReminder, setCurrentReminder] = useState(null)
  const [snoozedIds, setSnoozedIds] = useState(new Set())

  const themes = {
    personal: {
      bg: 'bg-white/95 dark:bg-slate-800/95',
      border: 'border-emerald-300 dark:border-emerald-700',
      shadow: 'shadow-emerald-500/20',
      button: 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700',
    },
    family: {
      bg: 'bg-white/95 dark:bg-slate-800/95',
      border: 'border-rose-300 dark:border-rose-700',
      shadow: 'shadow-rose-500/20',
      button: 'bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700',
    },
  }

  const currentTheme = themes[theme] || themes.personal

  useEffect(() => {
    const interval = setInterval(() => {
      const pending = habits.filter(
        (h) => !h.completedToday && !snoozedIds.has(h._id) && (h.streak === 0 || h.consistency < 50)
      )
      if (pending.length > 0 && !show) {
        const randomHabit = pending[Math.floor(Math.random() * pending.length)]
        setCurrentReminder(randomHabit)
        setShow(true)
      }
    }, 20000)

    return () => clearInterval(interval)
  }, [habits, snoozedIds, show])

  if (!show || !currentReminder) return null

  const handleSnooze = () => {
    setSnoozedIds((prev) => new Set(prev).add(currentReminder._id))
    setShow(false)
  }

  return (
    <div
      className={`fixed top-20 left-4 right-4 sm:left-auto sm:right-5 sm:w-80 backdrop-blur-xl ${currentTheme.bg} border-2 ${currentTheme.border} text-gray-900 dark:text-white p-5 rounded-3xl shadow-2xl ${currentTheme.shadow} z-40 transition-all duration-300`}
    >
      <div className="flex flex-col gap-3.5">
        <div className="flex items-center gap-3">
          <div className="text-3xl p-2 rounded-2xl bg-emerald-100/70 dark:bg-slate-700">🔔</div>
          <div>
            <h3 className="font-black text-lg text-gray-900 dark:text-white">Habit Reminder</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">Keep your momentum going!</p>
          </div>
        </div>

        <div className="p-3.5 bg-gray-50 dark:bg-slate-900/60 rounded-2xl border border-gray-200/70 dark:border-slate-700">
          <h4 className="font-bold text-base text-gray-800 dark:text-gray-100 mb-1">
            {currentReminder.name}
          </h4>
          <div className="text-xs text-gray-600 dark:text-gray-400">
            Current streak: <span className="font-bold text-sm">{currentReminder.streak || 0} 🔥</span>
          </div>
        </div>

        <div className="flex gap-2.5">
          <button
            onClick={() => {
              onDismiss(currentReminder._id)
              setShow(false)
            }}
            className={`flex-1 ${currentTheme.button} text-white font-bold py-2.5 px-4 rounded-xl shadow-md transition-all text-sm`}
          >
            ✅ Mark Done
          </button>
          <button
            onClick={handleSnooze}
            className="px-3.5 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-gray-700 dark:text-gray-200 font-medium text-sm transition-colors"
          >
            Later
          </button>
        </div>

        <button
          onClick={handleSnooze}
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 text-lg leading-none"
          aria-label="Close reminder"
        >
          ×
        </button>
      </div>
    </div>
  )
}
