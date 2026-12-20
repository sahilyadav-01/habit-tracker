import { createContext, useContext, useState, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckIcon, SparklesIcon, BellIcon } from './AppIcons'

const ToastContext = createContext({
  showToast: () => {},
})

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const showToast = useCallback(
    (message, type = 'info', duration = 3500) => {
      const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
      setToasts((prev) => [...prev.slice(-3), { id, message, type }])
      if (duration > 0) {
        setTimeout(() => removeToast(id), duration)
      }
    },
    [removeToast]
  )

  const typeStyles = {
    success: 'bg-emerald-600 text-white border-emerald-400/40',
    error: 'bg-rose-600 text-white border-rose-400/40',
    milestone: 'bg-gradient-to-r from-amber-500 via-orange-500 to-pink-500 text-white border-amber-300/50',
    info: 'bg-slate-900 dark:bg-slate-800 text-white border-slate-700/60',
  }

  const renderIcon = (type) => {
    if (type === 'success') return <CheckIcon className="w-4 h-4 flex-shrink-0" />
    if (type === 'milestone') return <SparklesIcon className="w-4 h-4 flex-shrink-0" />
    return <BellIcon className="w-4 h-4 flex-shrink-0" />
  }

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-24 md:bottom-5 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-sm z-[100] flex flex-col gap-2 pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-2xl shadow-xl border backdrop-blur-md ${typeStyles[toast.type] || typeStyles.info}`}
            >
              <div className="flex items-center gap-2.5 text-sm font-semibold">
                {renderIcon(toast.type)}
                <span>{toast.message}</span>
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-white/80 hover:text-white text-lg leading-none px-1"
                aria-label="Dismiss notification"
              >
                ×
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  return useContext(ToastContext)
}
