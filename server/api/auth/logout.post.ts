export default defineEventHandler(async (event) => {
  // Usuń cookie
  deleteCookie(event, 'auth_token')
  
  return {
    success: true,
    message: 'Wylogowano pomyślnie'
  }
})