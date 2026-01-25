import { findUserById } from '../../utils/db'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  
  if (!user) {
    return {
      success: false,
      message: 'Nie jesteś zalogowany',
      user: null
    }
  }
  
  try {
    const userData = findUserById(user.id)
    
    if (!userData) {
      // Użytkownik nie istnieje w bazie
      deleteCookie(event, 'auth_token')
      
      return {
        success: false,
        message: 'Użytkownik nie istnieje',
        user: null
      }
    }
    
    // Nie zwracaj hasła
    const { password, ...userWithoutPassword } = userData
    
    return {
      success: true,
      user: userWithoutPassword
    }
  } catch (error) {
    console.error('Błąd pobierania danych użytkownika:', error)
    return {
      success: false,
      message: 'Błąd serwera',
      user: null
    }
  }
})