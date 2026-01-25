export default defineNuxtRouteMiddleware(async (to, from) => {
  const auth = useAuth()
  
  // Tylko na kliencie
  if (process.client) {
    // Sprawdź autoryzację jeśli jeszcze nie zainicjalizowane
    if (!auth.isInitialized.value) {
      await auth.checkAuth()
    }
    
    // Ścieżki chronione
    const protectedRoutes = ['/teamview', '/profile']
    
    if (protectedRoutes.includes(to.path) && !auth.isAuthenticated.value) {
      return navigateTo('/login')
    }
    
    // Jeśli już zalogowany, przekieruj ze stron logowania/rejestracji
    if ((to.path === '/login' || to.path === '/register') && auth.isAuthenticated.value) {
      return navigateTo('/')
    }
  }
})