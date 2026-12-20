import { createContext, useContext, useState, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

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
      setToasts((prev) => [...prev.slice(-4), { id, message, type }])
      if (duration > 0) {
        setTimeout(() => removeToast(id), duration)
      }
    },
    [removeToast]
  )

  const typeStyles = {
    success: 'bg-emerald-600 text-white border-emerald-400/50',
    error: 'bg-rose-600 text-white border-rose-400/50',
    milestone: 'bg-gradient-to-r from-amber-500 via-orange-500 to-pink-500 text-white border-amber-300/60',
    info: 'bg-slate-800 dark:bg-slate-700 text-white border-slate-600/50',
  }

  const typeIcons = {
    success: '✅',
    error: '⚠️',
    milestone: '🏆',
    info: 'ℹ️',
  }

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-24 md:bottom-5 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-sm z-[100] flex flex-col gap-2 pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-2xl shadow-2xl border backdrop-blur-md ${typeStyles[toast.type] || typeStyles.info}`}
            >
              <div className="flex items-center gap-2.5 text-sm font-semibold">
                <span className="text-base">{typeIcons[toast.type] || typeIcons.info}</span>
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
