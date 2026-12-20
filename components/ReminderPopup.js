import { useState, useEffect } from 'react'
import { BellIcon, FlameIcon, CheckIcon } from './AppIcons'

export default function ReminderPopup({ habits = [], onDismiss, theme = 'personal' }) {
  const [show, setShow] = useState(false)
  const [currentReminder, setCurrentReminder] = useState(null)
  const [snoozedIds, setSnoozedIds] = useState(new Set())

  const themes = {
    personal: {
      border: 'border-emerald-300/80 dark:border-emerald-700/70',
      iconBg: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300',
      button: 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700',
    },
    family: {
      border: 'border-rose-300/80 dark:border-rose-700/70',
      iconBg: 'bg-rose-500/15 text-rose-600 dark:text-rose-300',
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
      className={`fixed top-20 left-4 right-4 sm:left-auto sm:right-5 sm:w-80 backdrop-blur-xl bg-white/95 dark:bg-slate-900/95 border ${currentTheme.border} text-slate-900 dark:text-white p-4 rounded-3xl shadow-2xl z-40 transition-all duration-300`}
    >
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3 pr-6">
          <div className={`p-2.5 rounded-2xl ${currentTheme.iconBg}`}>
            <BellIcon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Habit Reminder</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Keep your momentum going</p>
          </div>
        </div>

        <div className="p-3 bg-slate-50 dark:bg-slate-800/70 rounded-2xl border border-slate-200/70 dark:border-slate-700/70">
          <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-1">
            {currentReminder.name}
          </h4>
          <div className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-400">
            <FlameIcon className="w-3.5 h-3.5 text-orange-500" />
            <span>{currentReminder.streak || 0} day streak</span>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => {
              onDismiss(currentReminder._id)
              setShow(false)
            }}
            className={`flex-1 ${currentTheme.button} text-white font-bold py-2.5 px-4 rounded-xl shadow-md transition-all text-xs flex items-center justify-center gap-1.5 active:scale-95`}
          >
            <CheckIcon className="w-4 h-4" /> Complete
          </button>
          <button
            onClick={handleSnooze}
            className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs transition-colors"
          >
            Later
          </button>
        </div>

        <button
          onClick={handleSnooze}
          className="absolute top-3.5 right-3.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 text-lg leading-none"
          aria-label="Close reminder"
        >
          ×
        </button>
      </div>
    </div>
  )
}
