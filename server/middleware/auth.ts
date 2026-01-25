import { verifyToken } from '../utils/auth'

export default defineEventHandler(async (event) => {
  // Sprawdź token tylko z cookies
  const token = getCookie(event, 'auth_token')
  
  if (token) {
    try {
      const decoded = verifyToken(token)
      
      if (decoded) {
        // Ustaw użytkownika w kontekście
        event.context.user = {
          id: decoded.userId,
          login: decoded.login
        }
      }
    } catch (error) {
      console.error('Auth middleware error:', error)
    }
  }
})