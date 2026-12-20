import bcrypt from 'bcryptjs'
import dbConnect from '../../../lib/mongoose'
import User from '../../../lib/models/User'
import { signToken } from '../../../lib/auth'
import { verifyOtpSchema } from '../../../lib/validation'
import { getStore } from '../../../lib/store'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  try {
    const validation = verifyOtpSchema.safeParse(req.body)
    if (!validation.success) {
      return res.status(400).json({ message: 'Invalid email or 6-digit OTP format' })
    }

    const normalizedEmail = validation.data.email.toLowerCase()
    const { otp } = validation.data

    const conn = await dbConnect()
    if (conn) {
      const user = await User.findOne({ email: normalizedEmail })
      if (!user || !user.otp || !user.otpExpiresAt) {
        return res.status(400).json({ message: 'No OTP found. Request a new one.' })
      }
      if (user.otpExpiresAt < new Date()) {
        user.otp = undefined
        user.otpExpiresAt = undefined
        await user.save()
        return res.status(400).json({ message: 'OTP expired. Request a new one.' })
      }
      const isValidOtp = await bcrypt.compare(otp, user.otp)
      if (!isValidOtp) {
        return res.status(400).json({ message: 'Invalid OTP' })
      }
      user.otp = undefined
      user.otpExpiresAt = undefined
      await user.save()

      const token = signToken({ userId: user._id.toString(), email: normalizedEmail })
      return res.status(200).json({
        token,
        user: { id: user._id.toString(), email: normalizedEmail },
      })
    }

    // In-memory fallback
    const { users } = getStore()
    const userData = users.get(normalizedEmail)
    if (!userData || !userData.otp || !userData.otpExpiresAt) {
      return res.status(400).json({ message: 'No OTP found. Request a new one.' })
    }
    if (userData.otpExpiresAt < new Date()) {
      userData.otp = undefined
      userData.otpExpiresAt = undefined
      return res.status(400).json({ message: 'OTP expired. Request a new one.' })
    }

    const isValidOtp = await bcrypt.compare(otp, userData.otp)
    if (!isValidOtp) {
      return res.status(400).json({ message: 'Invalid OTP' })
    }

    userData.otp = undefined
    userData.otpExpiresAt = undefined

    const token = signToken({ userId: userData._id, email: normalizedEmail, name: userData.name || '' })
    return res.status(200).json({
      token,
      user: { id: userData._id, email: normalizedEmail, name: userData.name || '' },
    })
  } catch (error) {
    console.error('Verify OTP error:', error)
    return res.status(500).json({ message: 'Internal server error' })
  }
}
