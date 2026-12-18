import bcrypt from 'bcryptjs'
import dbConnect from '../../../lib/mongoose'
import User from '../../../lib/models/User'
import { signToken } from '../../../lib/auth'
import { registerSchema } from '../../../lib/validation'
import { getStore, genId } from '../../../lib/store'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  try {
    const validation = registerSchema.safeParse(req.body)
    if (!validation.success) {
      return res.status(400).json({
        message: validation.error.issues?.[0]?.message || 'Invalid email or password (min 8 chars)',
      })
    }

    const { email, password, name } = validation.data
    const normalizedEmail = email.toLowerCase()
    const hashedPassword = await bcrypt.hash(password, 10)

    const conn = await dbConnect()
    if (conn) {
      const existing = await User.findOne({ email: normalizedEmail })
      if (existing) {
        return res.status(409).json({ message: 'An account with this email already exists' })
      }
      const user = await User.create({
        email: normalizedEmail,
        password: hashedPassword,
      })
      const token = signToken({ userId: user._id.toString(), email: normalizedEmail, name: name || '' })
      return res.status(201).json({
        token,
        user: { id: user._id.toString(), email: normalizedEmail, name: name || '' },
      })
    }

    // In-memory fallback when MongoDB is unavailable
    const { users } = getStore()
    if (users.has(normalizedEmail)) {
      return res.status(409).json({ message: 'An account with this email already exists' })
    }
    const userId = genId('user')
    users.set(normalizedEmail, {
      _id: userId,
      email: normalizedEmail,
      name: name || '',
      password: hashedPassword,
      createdAt: new Date(),
    })

    const token = signToken({ userId, email: normalizedEmail, name: name || '' })
    return res.status(201).json({
      token,
      user: { id: userId, email: normalizedEmail, name: name || '' },
    })
  } catch (error) {
    console.error('Register error:', error)
    return res.status(500).json({ message: 'Server error during registration' })
  }
}
