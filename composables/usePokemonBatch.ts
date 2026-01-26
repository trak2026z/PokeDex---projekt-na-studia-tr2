import { usePokemonApi } from './usePokemonApi'

export const usePokemonBatch = () => {
  const { getPokemonById } = usePokemonApi()
  
  // Pobierz wiele pokemonów na raz (z ograniczeniem, żeby nie przeciążyć API)
  const getPokemonBatch = async (ids: number[]): Promise<Array<{id: number, name: string}>> => {
    if (ids.length === 0) return []
    
    // Ogranicz do 50 pokemonów na raz (możesz zmienić)
    const batchSize = 50
    const results: Array<{id: number, name: string}> = []
    
    for (let i = 0; i < ids.length; i += batchSize) {
      const batch = ids.slice(i, i + batchSize)
      
      try {
        // Użyj Promise.allSettled zamiast Promise.all, żeby jeden błąd nie zabił wszystkiego
        const promises = batch.map(async (id) => {
          try {
            const pokemon = await getPokemonById(id)
            return {
              id: pokemon.id,
              name: pokemon.name
            }
          } catch (error) {
            console.error(`Error loading pokemon ${id}:`, error)
            return null
          }
        })
        
        const batchResults = await Promise.allSettled(promises)
        
        // Zbierz tylko poprawne wyniki
        batchResults.forEach(result => {
          if (result.status === 'fulfilled' && result.value) {
            results.push(result.value)
          }
        })
        
        // Małe opóźnienie między batchami, żeby nie przeciążyć API
        if (i + batchSize < ids.length) {
          await new Promise(resolve => setTimeout(resolve, 100))
        }
      } catch (error) {
        console.error('Error in batch loading:', error)
      }
    }
    
    // Posortuj po ID
    return results.sort((a, b) => a.id - b.id)
  }
  
  // Alternatywna wersja - pobierz podstawowe dane z listy (szybsza)
  const getPokemonBasicBatch = async (ids: number[]): Promise<Array<{id: number, name: string}>> => {
    if (ids.length === 0) return []
    
    // Użyj endpointu /pokemon/{id} bo nie ma batch endpoint w PokeAPI
    return await getPokemonBatch(ids)
  }
  
  return {
    getPokemonBatch,
    getPokemonBasicBatch
  }
}