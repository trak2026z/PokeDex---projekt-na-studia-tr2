import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { useRuntimeConfig } from '#imports'

const SALT_ROUNDS = 10

export async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, SALT_ROUNDS)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(password, hash)
}

export function generateToken(userId: number, login: string): string {
  const config = useRuntimeConfig()
  return jwt.sign(
    { userId, login },
    config.jwtSecret,
    { expiresIn: '7d' }
  )
}

export function verifyToken(token: string): any {
  try {
    const config = useRuntimeConfig()
    return jwt.verify(token, config.jwtSecret)
  } catch (error) {
    return null
  }
}