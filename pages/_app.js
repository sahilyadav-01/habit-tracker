import '../styles/globals.css'
import Head from 'next/head'
import { useEffect } from 'react'
import { ToastProvider } from '../components/ToastContext'

export default function App({ Component, pageProps }) {
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme')
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [])

  return (
    <ToastProvider>
      <Head>
        <title>Habit Tracker Pro - Personal &amp; Family Monitor</title>
        <meta name="description" content="Track habits, streaks, daily reminders with family monitoring" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <Component {...pageProps} />
    </ToastProvider>
  )
}
