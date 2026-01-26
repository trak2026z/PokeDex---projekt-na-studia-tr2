import { prisma } from '../../utils/prisma'
import bcrypt from 'bcryptjs'


export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    
    const { login, password } = body
    
    if (!login || !password) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Missing login or password'
      })
    }
    
    // Znajdź użytkownika
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { login },
          { email: login }
        ]
      }
    })
    
    if (!user) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Invalid credentials'
      })
    }
    
    // Sprawdź hasło
    const validPassword = await bcrypt.compare(password, user.password)
    
    if (!validPassword) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Invalid credentials'
      })
    }
    
    // Ustaw sesję
    setCookie(event, 'user_id', user.id.toString(), {
      httpOnly: true,
      maxAge: 60 * 60 * 24 * 7
    })
    
    // Zwróć użytkownika (bez hasła)
    const { password: _, ...userWithoutPassword } = user
    
    return {
      success: true,
      user: userWithoutPassword
    }
    
  } catch (error: any) {
    console.error('Login error:', error)
    
    return createError({
      statusCode: error.statusCode || 500,
      statusMessage: error.message || 'Internal server error'
    })
  }
})