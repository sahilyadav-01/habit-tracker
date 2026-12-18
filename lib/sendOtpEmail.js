import nodemailer from 'nodemailer'

export async function sendOtpEmail(email, otp) {
  if (!process.env.SMTP_HOST) {
    return { success: true, mode: 'demo' }
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined,
  })

  await transporter.sendMail({
    from: process.env.SMTP_FROM || 'no-reply@habittracker.app',
    to: email,
    subject: 'Your Habit Tracker Verification Code',
    text: `Your 6-digit verification code is: ${otp}. It expires in 5 minutes.`,
  })

  return { success: true, mode: 'smtp' }
}
