import mongoose from 'mongoose'

const HabitSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    category: {
      type: String,
      enum: ['Health', 'Fitness', 'Mindfulness', 'Learning', 'Family', 'Productivity', 'Other'],
      default: 'Health',
    },
    family: { type: Boolean, default: false },
    frequency: { type: String, enum: ['daily', 'weekdays', 'weekly'], default: 'daily' },
    reminderTime: { type: String, default: '' },
    streak: { type: Number, default: 0 },
    consistency: { type: Number, default: 0 },
    completions: { type: Number, default: 0 },
    members: { type: Number, default: 1 },
    memberNames: { type: [String], default: [] },
  },
  { timestamps: true }
)

export default mongoose.models.Habit || mongoose.model('Habit', HabitSchema)
