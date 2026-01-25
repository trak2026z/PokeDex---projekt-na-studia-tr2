import bcrypt from 'bcryptjs'
import prisma from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    
    console.log('Register request for:', body.login)
    
    // Walidacja
    if (!body.login || !body.email || !body.password) {
      throw createError({
        statusCode: 400,
        message: 'Wszystkie pola są wymagane'
      })
    }
    
    if (body.password.length < 6) {
      throw createError({
        statusCode: 400,
        message: 'Hasło musi mieć minimum 6 znaków'
      })
    }
    
    // Walidacja emaila
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(body.email)) {
      throw createError({
        statusCode: 400,
        message: 'Nieprawidłowy format email'
      })
    }
    
    // Sprawdź czy użytkownik już istnieje
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { login: body.login },
          { email: body.email }
        ]
      }
    })
    
    if (existingUser) {
      throw createError({
        statusCode: 400,
        message: 'Użytkownik o takim loginie lub emailu już istnieje'
      })
    }
    
    // Hashuj hasło
    const hashedPassword = await bcrypt.hash(body.password, 10)
    
    // Utwórz użytkownika
    const user = await prisma.user.create({
      data: {
        login: body.login,
        email: body.email,
        password: hashedPassword
      }
    })
    
    return {
      success: true,
      message: 'Konto utworzone pomyślnie!',
      user: {
        id: user.id,
        login: user.login,
        email: user.email,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    }
    
  } catch (error: any) {
    console.error('Registration error:', error)
    
    // Obsługa specyficznych błędów PostgreSQL/Prisma
    let errorMessage = 'Rejestracja nie powiodła się'
    
    if (error.code === 'P2002') {
      errorMessage = 'Użytkownik o takim loginie lub emailu już istnieje'
    } else if (error.code === 'P1001') {
      errorMessage = 'Nie można połączyć się z bazą danych. Sprawdź połączenie z PostgreSQL.'
    } else if (error.message?.includes('connect')) {
      errorMessage = 'Błąd połączenia z bazą danych. Upewnij się że PostgreSQL jest uruchomiony.'
    }
    
    throw createError({
      statusCode: 400,
      message: errorMessage
    })
  }
})