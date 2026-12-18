import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import dbConnect from '../../../lib/mongoose'
import User from '../../../lib/models/User'
import { sendOtpSchema } from '../../../lib/validation'
import { sendOtpEmail } from '../../../lib/sendOtpEmail'
import { getStore, genId } from '../../../lib/store'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  try {
    const validation = sendOtpSchema.safeParse(req.body)
    if (!validation.success) {
      return res.status(400).json({ message: 'Invalid email format' })
    }

    const normalizedEmail = validation.data.email.toLowerCase()
    const otp = crypto.randomInt(100000, 1000000).toString()
    const hashedOtp = await bcrypt.hash(otp, 10)
    const otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000)

    const conn = await dbConnect()
    if (conn) {
      let user = await User.findOne({ email: normalizedEmail })
      if (!user) {
        const placeholderPassword = await bcrypt.hash(crypto.randomBytes(16).toString('hex'), 10)
        user = await User.create({
          email: normalizedEmail,
          password: placeholderPassword,
          otp: hashedOtp,
          otpExpiresAt,
        })
      } else {
        user.otp = hashedOtp
        user.otpExpiresAt = otpExpiresAt
        await user.save()
      }
    } else {
      const { users } = getStore()
      const existing = users.get(normalizedEmail)
      users.set(normalizedEmail, {
        _id: existing?._id || genId('user'),
        email: normalizedEmail,
        password: existing?.password || '',
        createdAt: existing?.createdAt || new Date(),
        ...existing,
        otp: hashedOtp,
        otpExpiresAt,
      })
    }

    try {
      await sendOtpEmail(normalizedEmail, otp)
    } catch (e) {
      console.warn('Email delivery skipped:', e.message)
    }

    const isDevDemo = process.env.NODE_ENV !== 'production' && !process.env.SMTP_HOST
    return res.status(200).json({
      success: true,
      message: isDevDemo
        ? `OTP generated for demo mode: ${otp}`
        : 'OTP sent! Please check your email.',
      ...(isDevDemo ? { demoOtp: otp } : {}),
    })
  } catch (error) {
    console.error('Send OTP error:', error)
    return res.status(500).json({ message: 'Internal server error' })
  }
}
