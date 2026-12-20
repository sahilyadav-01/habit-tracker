import bcrypt from 'bcryptjs'
import dbConnect from '../../../lib/mongoose'
import User from '../../../lib/models/User'
import { signToken } from '../../../lib/auth'
import { loginSchema } from '../../../lib/validation'
import { getStore } from '../../../lib/store'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  try {
    const validation = loginSchema.safeParse(req.body)
    if (!validation.success) {
      return res.status(400).json({ message: 'Invalid email or password' })
    }

    const { email, password } = validation.data
    const normalizedEmail = email.toLowerCase()

    const conn = await dbConnect()
    if (conn) {
      const user = await User.findOne({ email: normalizedEmail })
      if (!user || !user.password) {
        return res.status(401).json({ message: 'Invalid email or password' })
      }
      const isValid = await bcrypt.compare(password, user.password)
      if (!isValid) {
        return res.status(401).json({ message: 'Invalid email or password' })
      }
      const token = signToken({ userId: user._id.toString(), email: normalizedEmail })
      return res.status(200).json({
        token,
        user: { id: user._id.toString(), email: normalizedEmail },
      })
    }

    // In-memory fallback
    const { users } = getStore()
    const userData = users.get(normalizedEmail)
    if (!userData || !userData.password) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    const isValid = await bcrypt.compare(password, userData.password)
    if (!isValid) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    const token = signToken({ userId: userData._id, email: normalizedEmail, name: userData.name || '' })
    return res.status(200).json({
      token,
      user: { id: userData._id, email: normalizedEmail, name: userData.name || '' },
    })
  } catch (error) {
    console.error('Login error:', error)
    return res.status(500).json({ message: 'Server error during login' })
  }
}
