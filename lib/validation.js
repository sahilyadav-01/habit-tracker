import { z } from 'zod'

export const HABIT_CATEGORIES = [
  'Health',
  'Fitness',
  'Mindfulness',
  'Learning',
  'Family',
  'Productivity',
  'Other',
]

export const habitCreateSchema = z.object({
  name: z.string().trim().min(1, 'Habit name is required').max(100, 'Habit name must be 100 characters or fewer'),
  category: z.enum(HABIT_CATEGORIES).optional().default('Health'),
  family: z.boolean().optional().default(false),
  members: z.number().int().min(1).max(50).optional().default(1),
  memberNames: z.array(z.string().trim().min(1).max(40)).max(20).optional().default([]),
  frequency: z.enum(['daily', 'weekdays', 'weekly']).optional().default('daily'),
  reminderTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional().or(z.literal('')).default(''),
})

export const habitUpdateSchema = z.object({
  name: z.string().trim().min(1, 'Habit name is required').max(100).optional(),
  category: z.enum(HABIT_CATEGORIES).optional(),
  family: z.boolean().optional(),
  members: z.number().int().min(1).max(50).optional(),
  memberNames: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
  frequency: z.enum(['daily', 'weekdays', 'weekly']).optional(),
  reminderTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional().or(z.literal('')),
})

export const habitCompleteSchema = z.object({})

export const validateHabitCreate = (data) => habitCreateSchema.safeParse(data)
export const validateHabitUpdate = (data) => habitUpdateSchema.safeParse(data)
export const validateHabitComplete = (data) => habitCompleteSchema.safeParse(data || {})

// Auth schemas
export const registerSchema = z.object({
  email: z.string().trim().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().trim().min(1).max(60).optional(),
})

export const loginSchema = z.object({
  email: z.string().trim().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

export const sendOtpSchema = z.object({
  email: z.string().trim().email('Invalid email address'),
})

export const verifyOtpSchema = z.object({
  email: z.string().trim().email('Invalid email address'),
  otp: z.string().trim().length(6, 'OTP must be 6 digits'),
})
