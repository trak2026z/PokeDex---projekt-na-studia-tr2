import { prisma } from '../../utils/prisma'
import bcrypt from 'bcryptjs'


export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    
    // Walidacja
    const { login, email, password } = body
    
    if (!login || !email || !password) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Missing required fields'
      })
    }
    
    if (password.length < 6) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Password must be at least 6 characters'
      })
    }
    
    // Sprawdź czy użytkownik już istnieje
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { login },
          { email }
        ]
      }
    })
    
    if (existingUser) {
      throw createError({
        statusCode: 400,
        statusMessage: 'User with this login or email already exists'
      })
    }
    
    // Hash hasła
    const hashedPassword = await bcrypt.hash(password, 10)
    
    // Utwórz użytkownika
    const user = await prisma.user.create({
      data: {
        login,
        email,
        password: hashedPassword
      },
      select: {
        id: true,
        login: true,
        email: true,
        createdAt: true,
        updatedAt: true
      }
    })
    
    // Ustaw sesję/token
    // Dla prostoty - w rzeczywistej aplikacji użyj JWT lub session
    setCookie(event, 'user_id', user.id.toString(), {
      httpOnly: true,
      maxAge: 60 * 60 * 24 * 7 // 7 dni
    })
    
    return {
      success: true,
      user
    }
    
  } catch (error: any) {
    console.error('Registration error:', error)
    
    return createError({
      statusCode: error.statusCode || 500,
      statusMessage: error.message || 'Internal server error'
    })
  }
})