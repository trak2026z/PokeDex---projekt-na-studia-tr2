interface FavouriteResponse {
  favourites: number[]
}

export const useFavourites = () => {
  const favourites = useState<number[]>('favourites', () => [])
  const isLoading = useState('favourites-loading', () => false)
  const { user, isAuthenticated } = useAuth()


  const favouritesCount = computed(() => favourites.value.length)

  // Ładowanie ulubionych
  const loadFavourites = async () => {
    if (!isAuthenticated.value) {
      favourites.value = []
      return
    }
    
    isLoading.value = true
    try {
      const data = await $fetch<FavouriteResponse>('/api/favourites/my')
      favourites.value = data.favourites || []
    } catch (error) {
      console.error('Error loading favourites:', error)
      favourites.value = []
    } finally {
      isLoading.value = false
    }
  }

  // Dodaj do ulubionych
  const addToFavourites = async (pokemonId: number) => {
    if (!isAuthenticated.value) {
      return { success: false, message: 'Musisz być zalogowany' }
    }

    isLoading.value = true
    try {
      await $fetch('/api/favourites/add', {
        method: 'POST',
        body: { pokemonId }
      })
      favourites.value.push(pokemonId)
      return { success: true }
    } catch (error: any) {
      console.error('Error adding favourite:', error)
      return { 
        success: false, 
        message: error.data?.message || 'Wystąpił błąd' 
      }
    } finally {
      isLoading.value = false
    }
  }

  // Usuń z ulubionych
  const removeFromFavourites = async (pokemonId: number) => {
    if (!isAuthenticated.value) return { success: false }

    isLoading.value = true
    try {
      await $fetch('/api/favourites/remove', {
        method: 'POST',
        body: { pokemonId }
      })
      favourites.value = favourites.value.filter(id => id !== pokemonId)
      return { success: true }
    } catch (error) {
      console.error('Error removing favourite:', error)
      return { success: false }
    } finally {
      isLoading.value = false
    }
  }

  // Sprawdź czy pokemon jest w ulubionych
  const isFavourite = (pokemonId: number) => {
    return favourites.value.includes(pokemonId)
  }

  // Toggle - dodaj/usuń
  const toggleFavourite = async (pokemonId: number) => {
    if (!isAuthenticated.value) {
      return { 
        success: false, 
        message: 'Zaloguj się aby dodawać do ulubionych' 
      }
    }

    if (isFavourite(pokemonId)) {
      return await removeFromFavourites(pokemonId)
    } else {
      return await addToFavourites(pokemonId)
    }
  }

  // Załaduj ulubione przy inicjalizacji jeśli użytkownik zalogowany
  watch(isAuthenticated, (auth) => {
    if (auth) {
      loadFavourites()
    } else {
      favourites.value = []
    }
  }, { immediate: true })

  return {
    favourites,
    favouritesCount,
    isLoading,
    isFavourite, // zwykła funkcja, nie computed
    loadFavourites,
    addToFavourites,
    removeFromFavourites,
    toggleFavourite
  }
}