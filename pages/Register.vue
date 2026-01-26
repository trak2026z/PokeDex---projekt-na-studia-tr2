<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100 dark:from-gray-900 dark:to-gray-800">
    <div class="w-full max-w-md p-8">
      <div class="bg-white dark:bg-dark-card rounded-2xl shadow-2xl p-8">
        <!-- Logo -->
        <div class="text-center mb-8">
          <h1 class="text-3xl font-bold text-primary-600 dark:text-yellow-400">Pokedex</h1>
          <p class="text-gray-600 dark:text-gray-400 mt-2">Utwórz nowe konto</p>
        </div>
        
        <!-- Formularz -->
        <form @submit.prevent="handleRegister" class="space-y-6">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Login
            </label>
            <input
              v-model="form.login"
              type="text"
              required
              minlength="3"
              class="w-full px-4 py-3 border border-gray-300 dark:border-dark-border rounded-lg focus:ring-2 focus:ring-primary-500 dark:focus:ring-yellow-500 focus:border-transparent dark:bg-dark-bg dark:text-white transition-all"
              placeholder="Wprowadź login"
            >
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Email
            </label>
            <input
              v-model="form.email"
              type="email"
              required
              class="w-full px-4 py-3 border border-gray-300 dark:border-dark-border rounded-lg focus:ring-2 focus:ring-primary-500 dark:focus:ring-yellow-500 focus:border-transparent dark:bg-dark-bg dark:text-white transition-all"
              placeholder="twój@email.com"
            >
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Hasło
            </label>
            <input
              v-model="form.password"
              type="password"
              required
              minlength="6"
              class="w-full px-4 py-3 border border-gray-300 dark:border-dark-border rounded-lg focus:ring-2 focus:ring-primary-500 dark:focus:ring-yellow-500 focus:border-transparent dark:bg-dark-bg dark:text-white transition-all"
              placeholder="Minimum 6 znaków"
            >
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Potwierdź hasło
            </label>
            <input
              v-model="form.confirmPassword"
              type="password"
              required
              class="w-full px-4 py-3 border border-gray-300 dark:border-dark-border rounded-lg focus:ring-2 focus:ring-primary-500 dark:focus:ring-yellow-500 focus:border-transparent dark:bg-dark-bg dark:text-white transition-all"
              placeholder="Wprowadź hasło ponownie"
            >
          </div>
          
          <!-- Błędy -->
          <div v-if="error" class="p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg">
            <p class="text-red-600 dark:text-red-400 text-sm">{{ error }}</p>
          </div>
          
          <!-- Sukces -->
          <div v-if="success" class="p-4 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-lg">
            <p class="text-green-600 dark:text-green-400 text-sm">
              Konto utworzone pomyślnie! Przekierowywanie...
            </p>
          </div>
          
          <!-- Przycisk -->
          <button
            type="submit"
            :disabled="loading || success"
            class="w-full py-3 px-4 bg-green-600 hover:bg-green-700 dark:bg-green-500 dark:hover:bg-green-600 text-white rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span v-if="!loading">Zarejestruj się</span>
            <span v-else class="flex items-center justify-center gap-2">
              <svg class="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none"/>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
              </svg>
              Tworzenie konta...
            </span>
          </button>
          
          <!-- Link do logowania -->
          <div class="text-center">
            <p class="text-gray-600 dark:text-gray-400">
              Masz już konto?
              <NuxtLink to="/login" class="text-primary-600 dark:text-yellow-400 hover:underline font-medium">
                Zaloguj się
              </NuxtLink>
            </p>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const router = useRouter()
const auth = useAuth()
const loading = ref(false)
const error = ref<string | null>(null)
const success = ref(false)

const form = ref({
  login: '',
  email: '',
  password: '',
  confirmPassword: ''
})

const handleRegister = async () => {
  // Walidacja
  if (form.value.password !== form.value.confirmPassword) {
    error.value = 'Hasła nie są identyczne'
    return
  }
  
  if (form.value.password.length < 6) {
    error.value = 'Hasło musi mieć minimum 6 znaków'
    return
  }
  
  loading.value = true
  error.value = null
  
  const result = await auth.register(
    form.value.login,
    form.value.email,
    form.value.password
  )
  
  if (result.success) {
    success.value = true
    setTimeout(() => {
      router.push('/')
    }, 2000)
  } else {
    error.value = result.message || 'Błąd rejestracji'
  }
  
  loading.value = false
}
</script>