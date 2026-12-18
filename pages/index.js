import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { demoLogin } from '../lib/api'

export default function Home() {
  const router = useRouter()
  const [isLogin, setIsLogin] = useState(true)
  const [useOtp, setUseOtp] = useState(false)
  const [otpStep, setOtpStep] = useState('email')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [demoMode, setDemoMode] = useState(true)
  const [otpTimer, setOtpTimer] = useState(300)
  const [message, setMessage] = useState('')

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token && token.split('.').length === 3) {
      router.replace('/dashboard')
    }
  }, [router])

  useEffect(() => {
    if (otpStep === 'otp' && otpTimer > 0) {
      const timer = setTimeout(() => setOtpTimer((t) => t - 1), 1000)
      return () => clearTimeout(timer)
    } else if (otpStep === 'otp' && otpTimer === 0) {
      setMessage('OTP expired. Request a new one.')
    }
  }, [otpStep, otpTimer])

  const completeSession = (token, userName, provider) => {
    localStorage.setItem('token', token)
    if (userName) localStorage.setItem('name', userName)
    else if (!localStorage.getItem('name')) localStorage.setItem('name', 'User')
    localStorage.setItem('provider', provider)
    localStorage.setItem('userType', 'personal')
    router.push('/dashboard')
  }

  const handleGoogleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const data = await demoLogin({
        provider: 'google',
        email: email.trim() || 'demo@habittracker.app',
        name: name.trim() || 'Demo User',
      })
      completeSession(data.token, data.user?.name || 'Demo User', 'google')
    } catch (err) {
      setError(err.message || 'Failed to sign in')
      setLoading(false)
    }
  }

  const handleSendOtp = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')

    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.message || 'Failed to send OTP')
      } else {
        setMessage(data.message)
        setOtpStep('otp')
        setOtpTimer(300)
      }
    } catch {
      setError('Network error')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOtp = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.message || 'Verification failed')
      } else {
        completeSession(data.token, email.split('@')[0], 'otp')
      }
    } catch {
      setError('Network error')
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')

    if (demoMode) {
      try {
        const displayName = name.trim() || (email ? email.split('@')[0] : 'Demo User')
        const data = await demoLogin({
          provider: 'demo',
          email: email.trim() || 'demo@habittracker.app',
          name: displayName,
        })
        completeSession(data.token, displayName, 'email')
      } catch (err) {
        setError(err.message || 'Demo login failed')
        setLoading(false)
      }
      return
    }

    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register'
    const body = isLogin ? { email, password } : { email, password, name }

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.message || 'Authentication failed')
      } else {
        completeSession(data.token, name.trim() || data.user?.name || email.split('@')[0], 'email')
      }
    } catch {
      setError('Network error')
    } finally {
      setLoading(false)
    }
  }

  const toggleOtpMode = () => {
    setUseOtp(!useOtp)
    setOtpStep('email')
    setOtp('')
    setError('')
    setMessage('')
  }

  const requestNewOtp = () => {
    setOtpStep('email')
    setOtp('')
    setOtpTimer(300)
    setMessage('')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-blue-50 to-purple-50 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950 flex items-center justify-center p-4 sm:p-6 transition-colors">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center">
          <div className="mx-auto w-20 h-20 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-3xl flex items-center justify-center mb-4 shadow-2xl">
            <span className="text-3xl font-black text-white">HT</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
            Habit Tracker Pro
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mt-1.5">
            Personal &amp; Family Habit Monitor
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/60 dark:border-slate-800 p-6 sm:p-8 space-y-5">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
              {isLogin ? 'Welcome back' : 'Create Account'}
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {isLogin ? 'Sign in to track your daily streaks' : 'Start building better habits today'}
            </p>
          </div>

          {/* Quick Demo / Google Button */}
          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full bg-white dark:bg-slate-800 hover:bg-gray-50 dark:hover:bg-slate-700 border border-gray-200 dark:border-slate-700 rounded-2xl px-6 py-3.5 text-gray-900 dark:text-white font-semibold shadow-sm hover:shadow-md transition-all duration-200 flex items-center justify-center gap-3 disabled:opacity-50"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Continue with Google (Demo)
          </button>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200 dark:border-slate-700" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="px-3 bg-white dark:bg-slate-900 text-gray-500 dark:text-gray-400">or use email</span>
            </div>
          </div>

          {otpStep === 'email' && (
            <form onSubmit={useOtp ? handleSendOtp : handlePasswordSubmit} className="space-y-4">
              {!isLogin && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Full name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white rounded-2xl focus:ring-4 focus:ring-indigo-200 dark:focus:ring-indigo-900/50 focus:border-indigo-400 focus:outline-none transition-all text-base"
                    placeholder="Sahil Yadav"
                    required={!isLogin && !demoMode}
                    disabled={loading}
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Email address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white rounded-2xl focus:ring-4 focus:ring-indigo-200 dark:focus:ring-indigo-900/50 focus:border-indigo-400 focus:outline-none transition-all text-base"
                  placeholder="you@example.com"
                  required={!demoMode || useOtp}
                  disabled={loading}
                />
              </div>

              {!useOtp && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white rounded-2xl focus:ring-4 focus:ring-indigo-200 dark:focus:ring-indigo-900/50 focus:border-indigo-400 focus:outline-none transition-all text-base"
                    placeholder="••••••••"
                    required={!demoMode}
                    disabled={loading}
                  />
                </div>
              )}

              {error && (
                <div className="p-3.5 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-2xl text-red-800 dark:text-red-300 text-sm font-medium">
                  {error}
                </div>
              )}

              {message && (
                <div className="p-3.5 bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 rounded-2xl text-emerald-800 dark:text-emerald-300 text-sm font-medium">
                  {message}
                </div>
              )}

              {!useOtp && (
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={demoMode}
                      onChange={(e) => setDemoMode(e.target.checked)}
                      className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                      disabled={loading}
                    />
                    <span className="text-gray-700 dark:text-gray-300 font-medium">
                      Instant Demo Mode
                    </span>
                  </label>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold py-3.5 px-6 rounded-2xl shadow-lg hover:shadow-xl focus:ring-4 focus:ring-indigo-200 transition-all duration-200 text-base disabled:opacity-50"
              >
                {loading
                  ? 'Signing in...'
                  : useOtp
                  ? 'Send OTP'
                  : demoMode
                  ? 'Enter Demo Dashboard'
                  : isLogin
                  ? 'Sign in'
                  : 'Create account'}
              </button>

              <div className="text-center text-sm">
                <button
                  type="button"
                  onClick={toggleOtpMode}
                  disabled={loading}
                  className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
                >
                  {useOtp ? 'Use password instead' : 'Sign in with Email OTP instead'}
                </button>
              </div>
            </form>
          )}

          {otpStep === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Enter 6-digit OTP sent to {email}
                </label>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                  maxLength={6}
                  className="w-full px-6 py-3.5 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white rounded-2xl focus:ring-4 focus:ring-indigo-200 focus:border-indigo-400 text-2xl font-mono tracking-widest text-center font-bold"
                  placeholder="123456"
                  required
                  disabled={loading}
                />
              </div>

              {message && (
                <div className="p-3 bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 rounded-xl text-emerald-800 dark:text-emerald-300 text-xs font-medium text-center">
                  {message}
                </div>
              )}

              <div className="text-center text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-slate-800 p-2.5 rounded-xl">
                {otpTimer > 0 ? `Expires in ${otpTimer}s` : 'OTP expired'}
              </div>

              {error && (
                <div className="p-3.5 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-2xl text-red-800 dark:text-red-300 text-sm font-medium">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || otpTimer === 0 || otp.length !== 6}
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold py-3.5 px-6 rounded-2xl shadow-lg transition-all text-base disabled:opacity-50"
              >
                {loading ? 'Verifying...' : 'Verify OTP'}
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={requestNewOtp}
                  className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium text-sm"
                >
                  Change email or resend OTP
                </button>
              </div>
            </form>
          )}

          <div className="text-center pt-4 border-t border-gray-200 dark:border-slate-800">
            <button
              onClick={() => {
                setIsLogin(!isLogin)
                setError('')
                setMessage('')
              }}
              className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold text-sm"
            >
              {isLogin ? 'Need an account? Create one' : 'Already have an account? Sign in'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
