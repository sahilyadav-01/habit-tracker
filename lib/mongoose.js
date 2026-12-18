import mongoose from 'mongoose'

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/habittracker'

let cached = global.mongoose

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null, unavailable: false }
}

/**
 * Connects to MongoDB if available.
 * Returns the mongoose instance, or null if MongoDB is unreachable so callers
 * can fall back to the shared in-memory store in demo/local environments.
 */
async function dbConnect() {
  if (cached.conn) {
    return cached.conn
  }
  if (cached.unavailable) {
    return null
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      serverSelectionTimeoutMS: 2000,
      connectTimeoutMS: 2000,
    }

    cached.promise = mongoose
      .connect(MONGODB_URI, opts)
      .then((m) => m)
      .catch((err) => {
        console.warn('MongoDB unavailable, using in-memory store:', err.message)
        cached.unavailable = true
        cached.promise = null
        return null
      })
  }

  cached.conn = await cached.promise
  return cached.conn
}

export default dbConnect
