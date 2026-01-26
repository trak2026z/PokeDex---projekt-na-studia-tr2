<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 dark:from-dark-bg dark:to-gray-900">
    <div class="flex min-h-screen">
      <aside class="w-64 bg-white dark:bg-dark-card shadow-xl fixed h-full z-10 flex flex-col">
        <div class="p-6 border-b border-gray-200 dark:border-dark-border">
          <h1 class="text-2xl font-bold text-primary-600 dark:text-yellow-400">Pokedex</h1>
        </div>

        <nav class="flex-1 p-4">
          <!-- Pokemony link - bez counta -->
          <NuxtLink
            to="/"
            class="flex items-center gap-3 px-4 py-3 mb-2 rounded-lg transition-all hover:bg-primary-50 dark:hover:bg-dark-border"
            :class="route.path === '/' ? 'bg-primary-100 dark:bg-dark-border text-primary-700 dark:text-yellow-400' : 'text-gray-700 dark:text-gray-300'"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
            </svg>
            <span class="font-medium">Pokemony</span>
          </NuxtLink>

          <!-- Twoja Drużyna link z dynamicznym countem -->
          <NuxtLink
            to="/teamview"
            class="flex items-center gap-3 px-4 py-3 mb-2 rounded-lg transition-all hover:bg-primary-50 dark:hover:bg-dark-border"
            :class="route.path === '/teamview' ? 'bg-primary-100 dark:bg-dark-border text-primary-700 dark:text-yellow-400' : 'text-gray-700 dark:text-gray-300'"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
            </svg>
            <span class="font-medium">Twoja Drużyna</span>
            <!-- Dynamiczny count z teamDatabase -->
            <span v-if="teamDatabase.teamCount > 0" class="ml-auto bg-primary-500 dark:bg-yellow-500 text-white dark:text-black text-xs px-2 py-1 rounded-full">
              {{ teamDatabase.teamCount }}
            </span>
          </NuxtLink>

          <!-- Lokalizacje - bez counta -->
          <NuxtLink
            to="/locationsview"
            class="flex items-center gap-3 px-4 py-3 mb-2 rounded-lg transition-all hover:bg-primary-50 dark:hover:bg-dark-border"
            :class="route.path === '/locationsview' ? 'bg-primary-100 dark:bg-dark-border text-primary-700 dark:text-yellow-400' : 'text-gray-700 dark:text-gray-300'"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
            </svg>
            <span class="font-medium">Lokalizacje</span>
          </NuxtLink>

          <!-- Umiejętności - bez counta -->
          <NuxtLink
            to="/abilitiesview"
            class="flex items-center gap-3 px-4 py-3 mb-2 rounded-lg transition-all hover:bg-primary-50 dark:hover:bg-dark-border"
            :class="route.path === '/abilitiesview' ? 'bg-primary-100 dark:bg-dark-border text-primary-700 dark:text-yellow-400' : 'text-gray-700 dark:text-gray-300'"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
            </svg>
            <span class="font-medium">Umiejętności</span>
          </NuxtLink>

          <!-- Ulubione link z dynamicznym countem -->
          <NuxtLink 
            to="/favourites" 
            class="flex items-center gap-3 px-4 py-3 mb-2 rounded-lg transition-all hover:bg-primary-50 dark:hover:bg-dark-border"
            :class="route.path === '/favourites' ? 'bg-primary-100 dark:bg-dark-border text-primary-700 dark:text-yellow-400' : 'text-gray-700 dark:text-gray-300'"
          >
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
            </svg>
            <span class="font-medium">Ulubione</span>
            <!-- Dynamiczny count z favourites -->
            <span v-if="favourites.favouritesCount > 0" 
                  class="ml-auto bg-red-500 text-white dark:text-white text-xs rounded-full px-2 py-1">
              {{ favourites.favouritesCount }}
            </span>
          </NuxtLink>
        </nav>

        <div class="p-4 border-t border-gray-200 dark:border-dark-border">
          <!-- Stan ładowania -->
          <div v-if="auth.isLoading && !auth.isInitialized" class="space-y-3">
            <div class="animate-pulse space-y-4">
              <div class="h-12 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
              <div class="grid grid-cols-2 gap-2">
                <div class="h-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
                <div class="h-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
              </div>
              <div class="h-12 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
            </div>
          </div>

          <!-- Stan zalogowany -->
          <div v-else-if="auth.isInitialized && user" class="space-y-3">
            <div class="flex items-center gap-3 p-3 bg-primary-50 dark:bg-dark-border rounded-lg">
              <div class="w-10 h-10 bg-primary-500 dark:bg-yellow-500 rounded-full flex items-center justify-center">
                <span class="font-bold text-white dark:text-black">
                  {{ user.login?.charAt(0).toUpperCase() }}
                </span>
              </div>
              <div class="flex-1">
                <p class="font-semibold text-gray-800 dark:text-white">{{ user.login }}</p>
                <p class="text-xs text-gray-500 dark:text-gray-400">{{ user.email }}</p>
              </div>
            </div>
            
            <div class="grid grid-cols-2 gap-2">
              <!-- Dynamiczny count ulubionych -->
              <div class="text-center p-2 bg-gray-50 dark:bg-gray-800 rounded">
                <p class="text-lg font-bold text-primary-600 dark:text-yellow-400">
                  {{ favourites.favouritesCount || 0 }}
                </p>
                <p class="text-xs text-gray-600 dark:text-gray-400">Ulubione</p>
              </div>
              <!-- Dynamiczny count drużyny -->
              <div class="text-center p-2 bg-gray-50 dark:bg-gray-800 rounded">
                <p class="text-lg font-bold text-primary-600 dark:text-yellow-400">
                  {{ teamDatabase.teamCount || 0 }}
                </p>
                <p class="text-xs text-gray-600 dark:text-gray-400">Zespoły</p>
              </div>
            </div>
            
            <button
              @click="handleLogout"
              :disabled="isLoggingOut"
              class="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-red-500 hover:bg-red-600 transition-colors text-white disabled:opacity-50"
            >
              <svg v-if="!isLoggingOut" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
              </svg>
              <svg v-else class="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
              </svg>
              <span class="font-medium">
                {{ isLoggingOut ? 'Wylogowywanie...' : 'Wyloguj się' }}
              </span>
            </button>
          </div>
          
          <!-- Stan niezalogowany -->
          <div v-else class="space-y-3">
            <NuxtLink
              to="/login"
              class="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-primary-600 hover:bg-primary-700 transition-colors text-white"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"></path>
              </svg>
              <span class="font-medium">Zaloguj się</span>
            </NuxtLink>
            
            <NuxtLink
              to="/register"
              class="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-green-600 hover:bg-green-700 transition-colants text-white"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"></path>
              </svg>
              <span class="font-medium">Zarejestruj się</span>
            </NuxtLink>
          </div>
          
          <button
            @click="toggleDarkMode"
            class="w-full mt-3 flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-gray-100 dark:bg-dark-border hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors text-gray-700 dark:text-gray-300"
          >
            <svg v-if="!isDark" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path>
            </svg>
            <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path>
            </svg>
            <span class="font-medium">{{ isDark ? 'Tryb jasny' : 'Tryb ciemny' }}</span>
          </button>
        </div>
      </aside>

      <main class="flex-1 ml-64 p-8">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const { isDark, toggleDarkMode } = useDarkMode()
const auth = useAuth()
const favourites = useFavourites()
const teamDatabase = useTeamDatabase()

const user = computed(() => auth.user.value)
const isLoggingOut = ref(false)

// Reaktywne wartości
const favouritesCount = computed(() => {
  if (!auth.isAuthenticated.value) return 0
  return favourites.favouritesCount.value || 0
})

const teamCount = computed(() => {
  if (!auth.isAuthenticated.value) return 0
  return teamDatabase.teamCount.value || 0
})

onMounted(async () => {
  await auth.checkAuth()
})

const handleLogout = async () => {
  isLoggingOut.value = true
  try {
    await auth.logout()
  } catch (error) {
    console.error('Logout failed:', error)
  } finally {
    isLoggingOut.value = false
  }
}

// Watch dla zmian autoryzacji - odśwież dane
watch(() => auth.isAuthenticated.value, (isAuth) => {
  if (isAuth) {
    favourites.loadFavourites()
    teamDatabase.loadTeam()
  }
}, { immediate: true })
</script>