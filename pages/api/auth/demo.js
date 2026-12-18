import { signToken } from '../../../lib/auth'

export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  const { provider = 'demo', email = 'demo@habittracker.app', name = 'Demo User' } = req.body || {}

  const token = signToken({
    userId: 'demo_user',
    email,
    name,
    isDemo: true,
    provider,
  })

  return res.status(200).json({
    token,
    user: { id: 'demo_user', email, name, isDemo: true },
  })
}
