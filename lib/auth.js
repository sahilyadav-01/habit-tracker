import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'habit-tracker-dev-secret-change-in-prod'

export function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' })
}

export function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET)
}

export function getAuthUser(req) {
  const authHeader = req.headers.authorization || ''
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null
  if (!token) {
    const err = new Error('Unauthorized: missing token')
    err.statusCode = 401
    throw err
  }
  try {
    return verifyToken(token)
  } catch {
    const err = new Error('Unauthorized: invalid or expired token')
    err.statusCode = 401
    throw err
  }
}
