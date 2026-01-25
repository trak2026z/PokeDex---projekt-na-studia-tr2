import { verifyPassword, generateToken } from '../../utils/auth'
import { findUserByLoginOrEmail } from '../../utils/db'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    
    if (!body.login || !body.password) {
      throw new Error('Brak danych logowania')
    }
    
    // Znajdź użytkownika
    const user = findUserByLoginOrEmail(body.login)
    
    if (!user) {
      throw new Error('Nieprawidłowy login lub hasło')
    }
    
    // Sprawdź hasło
    const passwordValid = await verifyPassword(body.password, user.password)
    
    if (!passwordValid) {
      throw new Error('Nieprawidłowy login lub hasło')
    }
    
    // Generuj token
    const token = generateToken(user.id, user.login)
    
    // Ustaw cookie
    setCookie(event, 'auth_token', token, {
      httpOnly: true,
      maxAge: 60 * 60 * 24 * 7,
      sameSite: 'strict',
      secure: process.env.NODE_ENV === 'production',
      path: '/'
    })
    
    // Nie zwracaj hasła
    const { password, ...userWithoutPassword } = user
    
    return {
      success: true,
      message: 'Zalogowano pomyślnie',
      user: userWithoutPassword
    }
    
  } catch (error: any) {
    console.error('Błąd logowania:', error)
    
    return createError({
      statusCode: 401,
      statusMessage: error.message || 'Logowanie nie powiodło się'
    })
  }
})