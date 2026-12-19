import '../styles/globals.css'
import Head from 'next/head'
import { useEffect } from 'react'
import { useRouter } from 'next/router'
import { ToastProvider } from '../components/ToastContext'

export default function App({ Component, pageProps }) {
  const router = useRouter()
  const showMobileTabSpace = ['/dashboard', '/family', '/profile'].includes(router.pathname)

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme')
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }

    const isNative = Boolean(window.Capacitor?.isNativePlatform?.())
    if (!isNative && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {})
    }
  }, [])

  return (
    <ToastProvider>
      <Head>
        <title>Habit Tracker Pro - Personal &amp; Family Monitor</title>
        <meta name="description" content="Track habits, streaks, daily reminders with family monitoring" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover"
        />
        <meta name="theme-color" content="#4f46e5" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="HabitTracker" />
        <link rel="manifest" href="/manifest.json" />
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
        <link rel="icon" type="image/png" href="/favicon.png" />
      </Head>
      <div className={showMobileTabSpace ? 'pb-20 md:pb-0' : ''}>
        <Component {...pageProps} />
      </div>
    </ToastProvider>
  )
}
