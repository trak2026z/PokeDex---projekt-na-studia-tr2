interface User {
  id: number
  login: string
  email: string
  createdAt: string
  updatedAt: string
  favourites: { pokemonId: number }[]
  teams: { id: number; name?: string; pokemons: number[] }[]
}

export const useAuth = () => {
  const user = useState<User | null>('user', () => null)
  const isAuthenticated = computed(() => null !== user.value)
  const isLoading = useState('auth-loading', () => true)
  const isInitialized = useState('auth-initialized', () => false)
  
  // Sprawdź czy użytkownik jest zalogowany
  const checkAuth = async () => {
    if (process.client) {
      isLoading.value = true
      try {
        const data = await $fetch('/api/auth/me')
        
        if (data?.success && data.user) {
          user.value = data.user
        } else {
          user.value = null
        }
        return !!data?.success
      } catch (error: any) {
        console.error('Auth check error:', error)
        user.value = null
        return false
      } finally {
        isLoading.value = false
        isInitialized.value = true
      }
    }
    return false
  }
  
  // Logowanie
  const login = async (loginInput: string, password: string) => { // Zmień nazwę parametru
    try {
      const data = await $fetch('/api/auth/login', {
        method: 'POST',
        body: { login: loginInput, password } // Użyj loginInput
      })
      
      if (data?.success) {
        await checkAuth() // Odśwież stan
        return { success: true, user: data.user }
      } else {
        return { 
          success: false, 
          message: data?.message || 'Login failed' 
        }
      }
    } catch (error: any) {
      console.error('Login error:', error)
      return { 
        success: false, 
        message: error.data?.message || error.message || 'Login failed' 
      }
    }
  }
  
  // Rejestracja
  const register = async (loginInput: string, email: string, password: string) => { // Zmień nazwę
    try {
      const data = await $fetch('/api/auth/register', {
        method: 'POST',
        body: { login: loginInput, email, password } // Użyj loginInput
      })
      
      if (data?.success) {
        // Automatyczne logowanie po rejestracji
        const loginResult = await login(loginInput, password) // Użyj loginInput
        return loginResult
      } else {
        return { 
          success: false, 
          message: data?.message || 'Registration failed' 
        }
      }
    } catch (error: any) {
      console.error('Register error:', error)
      return { 
        success: false, 
        message: error.data?.message || error.message || 'Registration failed' 
      }
    }
  }
  
  // Wylogowanie
  const logout = async () => {
    try {
      await $fetch('/api/auth/logout', { 
        method: 'POST' 
      })
      
      // Wyczyść stan lokalny
      user.value = null
      isInitialized.value = false
      
      // Odśwież stronę
      if (process.client) {
        // window.location.href = '/'
      }
      
      return { success: true }
    } catch (error) {
      console.error('Logout error:', error)
      // Nawet jeśli API się nie udało, wyczyść stan lokalny
      user.value = null
      isInitialized.value = false
      if (process.client) {
        // window.location.href = '/'
      }
      return { success: true }
    }
  }
  
  return {
    user,
    isAuthenticated,
    isLoading,
    isInitialized,
    checkAuth,
    login,
    register,
    logout
  }
}