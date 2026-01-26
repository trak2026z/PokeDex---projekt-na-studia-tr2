<template>
  <div>
    <div class="mb-8">
      <h1 class="text-4xl font-bold text-gray-800 dark:text-white mb-2">Moje ulubione Pokemony</h1>
      <p class="text-gray-600 dark:text-gray-400">
        <span v-if="!auth.user">Zaloguj się aby zobaczyć swoje ulubione pokemony</span>
        <span v-else-if="loading">Ładowanie...</span>
        <span v-else>Masz {{ filteredPokemon.length }} ulubionych pokemonów</span>
      </p>
    </div>

    <!-- Komunikat gdy nie zalogowany -->
    <div v-if="!auth.user" class="text-center py-12 bg-white dark:bg-dark-card rounded-xl shadow-lg">
      <svg class="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
      </svg>
      <p class="text-gray-600 dark:text-gray-400 mb-4">Musisz być zalogowany aby zobaczyć ulubione pokemony</p>
      <NuxtLink 
        to="/login" 
        class="inline-block px-6 py-3 bg-primary-600 dark:bg-yellow-500 text-white dark:text-black font-semibold rounded-lg hover:bg-primary-700 dark:hover:bg-yellow-600 transition-colors"
      >
        Zaloguj się
      </NuxtLink>
    </div>

    <!-- Ładowanie -->
    <div v-else-if="loading" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
      <div v-for="i in 10" :key="i" class="bg-white dark:bg-dark-card rounded-xl p-4 shadow-lg animate-pulse">
        <div class="bg-gray-200 dark:bg-dark-border rounded-lg h-48 mb-4"></div>
        <div class="bg-gray-200 dark:bg-dark-border h-4 rounded mb-2"></div>
        <div class="bg-gray-200 dark:bg-dark-border h-3 rounded w-2/3"></div>
      </div>
    </div>

    <!-- Pusta lista -->
    <div v-else-if="favouritesList.length === 0" class="text-center py-12 bg-white dark:bg-dark-card rounded-xl shadow-lg">
      <svg class="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
      </svg>
      <p class="text-gray-600 dark:text-gray-400">Nie masz jeszcze żadnych ulubionych pokemonów</p>
      <NuxtLink 
        to="/" 
        class="inline-block mt-4 px-6 py-3 bg-primary-600 dark:bg-yellow-500 text-white dark:text-black font-semibold rounded-lg hover:bg-primary-700 dark:hover:bg-yellow-600 transition-colors"
      >
        Przeglądaj pokemony
      </NuxtLink>
    </div>

    <!-- Lista ulubionych pokemonów -->
    <div v-else-if="filteredPokemon.length > 0" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
      <div
        v-for="pokemon in filteredPokemon"
        :key="pokemon.id"
        class="bg-white dark:bg-dark-card rounded-xl p-4 shadow-lg hover:shadow-2xl transform hover:-translate-y-2 transition-all cursor-pointer group relative"
      >
        <!-- Przycisk serduszka -->
        <button
          @click.stop="removeFromFavourites(pokemon.id)"
          class="absolute top-3 right-3 z-10 p-2 bg-white/80 dark:bg-dark-card/80 backdrop-blur-sm rounded-full hover:bg-white dark:hover:bg-dark-card transition-colors"
          :disabled="favourites.isLoading"
          title="Usuń z ulubionych"
        >
          <svg class="w-6 h-6 text-red-500" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
        </button>

        <!-- Obraz i informacje -->
        <div @click="openPokemonModal(pokemon.id)" class="relative">
          <div class="bg-gradient-to-br from-red-100 to-pink-200 dark:from-red-900/30 dark:to-pink-900/30 rounded-lg p-4 mb-4">
            <img
              :src="pokemonImage(pokemon.id)"
              :alt="pokemon.name"
              class="w-full h-auto group-hover:scale-110 transition-transform"
            />
          </div>
          <p class="text-sm text-gray-500 dark:text-gray-400 mb-1">#{{ formatId(pokemon.id) }}</p>
          <h3 class="text-lg font-semibold capitalize text-gray-800 dark:text-white">{{ pokemon.name }}</h3>
        </div>

        <!-- Przycisk drużyny -->
        <button
          @click.stop="handleQuickAdd(pokemon.id)"
          class="mt-3 w-full bg-primary-500 hover:bg-primary-600 dark:bg-yellow-500 dark:hover:bg-yellow-600 text-white dark:text-black text-sm font-medium py-2 rounded-lg transition-colors"
        >
          {{ isInTeam(pokemon.id) ? 'W drużynie' : 'Dodaj do drużyny' }}
        </button>
      </div>
    </div>

    <!-- Jeśli nic nie pasuje -->
    <div v-else class="text-center py-12">
      <svg class="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
      </svg>
      <p class="text-gray-600 dark:text-gray-400">Nie udało się załadować ulubionych pokemonów</p>
      <button
        @click="loadFavouritePokemon"
        class="mt-4 inline-block px-6 py-3 bg-primary-600 dark:bg-yellow-500 text-white dark:text-black font-semibold rounded-lg hover:bg-primary-700 dark:hover:bg-yellow-600 transition-colors"
      >
        Spróbuj ponownie
      </button>
    </div>

    <PokemonModal
      :pokemon-id="selectedPokemonId"
      :is-open="isModalOpen"
      @close="closeModal"
    />
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'default',
})

// Composables
const auth = useAuth()
const favourites = useFavourites()
const { isInTeam } = usePokemonTeam()
const { getPokemonBatch } = usePokemonBatch()

// State
const filteredPokemon = ref<Array<{id: number, name: string}>>([])
const loading = ref(false)
const selectedPokemonId = ref<number | null>(null)
const isModalOpen = ref(false)

// Computed - bezpieczne pobranie listy ulubionych
const favouritesList = computed(() => {
  if (!favourites.favourites) {
    return []
  }
  
  // Sprawdź różne formaty
  if (Array.isArray(favourites.favourites)) {
    return favourites.favourites
  }
  
  // Jeśli to ref/reactive
  if (favourites.favourites.value !== undefined) {
    return Array.isArray(favourites.favourites.value) 
      ? favourites.favourites.value 
      : []
  }
  
  return []
})

// Helper functions
const formatId = (id: number) => id.toString().padStart(3, '0')
const pokemonImage = (id: number) => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`

// Ładowanie ulubionych pokemonów
const loadFavouritePokemon = async () => {
  console.log('=== loadFavouritePokemon START ===')
  console.log('User:', auth.user?.id)
  console.log('Favourites list:', favouritesList.value)
  
  if (!auth.user) {
    console.log('No user, clearing data')
    filteredPokemon.value = []
    loading.value = false
    return
  }
  
  if (favouritesList.value.length === 0) {
    console.log('Empty favourites list')
    filteredPokemon.value = []
    loading.value = false
    return
  }
  
  loading.value = true
  console.log('Loading started...')
  
  try {
    console.log('Fetching pokemon batch...')
    const results = await getPokemonBatch(favouritesList.value)
    console.log('Batch results:', results)
    
    if (results && results.length > 0) {
      filteredPokemon.value = results
        .filter(pokemon => pokemon !== null)
        .map(pokemon => ({
          id: pokemon.id,
          name: pokemon.name
        }))
        .sort((a, b) => a.id - b.id)
      console.log('Filtered pokemon set:', filteredPokemon.value)
    } else {
      console.log('No results from batch')
      filteredPokemon.value = []
    }
    
  } catch (error) {
    console.error('Error in loadFavouritePokemon:', error)
    filteredPokemon.value = []
  } finally {
    console.log('Setting loading to false')
    loading.value = false
    console.log('=== loadFavouritePokemon END ===')
  }
}

// Usuwanie z ulubionych
const removeFromFavourites = async (pokemonId: number) => {
  const result = await favourites.removeFromFavourites(pokemonId)
  if (result.success) {
    filteredPokemon.value = filteredPokemon.value.filter(p => p.id !== pokemonId)
  }
}

// Modal functions
const openPokemonModal = (id: number) => {
  selectedPokemonId.value = id
  isModalOpen.value = true
}

const closeModal = () => {
  isModalOpen.value = false
  selectedPokemonId.value = null
}

const handleQuickAdd = (id: number) => {
  openPokemonModal(id)
}

// Reaktywne ładowanie
watch(favouritesList, (newVal, oldVal) => {
  console.log('Favourites list changed:', { new: newVal, old: oldVal })
  if (JSON.stringify(newVal) !== JSON.stringify(oldVal)) {
    loadFavouritePokemon()
  }
}, { deep: true })

// Ładowanie przy montowaniu
onMounted(() => {
  console.log('Favourites mounted, user:', auth.user)
  if (auth.user) {
    loadFavouritePokemon()
  }
})

// Reaktywne ładowanie przy logowaniu
watch(() => auth.user, (user) => {
  console.log('User changed:', user)
  if (user) {
    loadFavouritePokemon()
  } else {
    filteredPokemon.value = []
    loading.value = false
  }
}, { deep: true })
</script>