import type { Pokemon } from '~/types/pokemon'
import { usePokemonApi } from './usePokemonApi'

interface TeamResponse {
  teams: Array<{
    id: number
    name?: string
    pokemons: number[]
  }>
  error?: boolean
  message?: string
}

export const useTeamDatabase = () => {
  const teams = useState<Array<{id: number, name?: string, pokemons: number[]}>>('user-teams', () => [])
  const teamPokemons = useState<Pokemon[]>('team-pokemons', () => [])
  const isLoading = useState('team-loading', () => false)
  const error = useState('team-error', () => '')
  const auth = useAuth()

    const teamCount = computed(() => {
    if (teams.value.length === 0 || !teams.value[0]) return 0
    return teams.value[0].pokemons.length
  })
  
  // Załaduj pokemony z drużyny
  const loadTeamPokemons = async (pokemonIds: number[]) => {
    console.log('loadTeamPokemons called with IDs:', pokemonIds)
    
    if (pokemonIds.length === 0) {
      teamPokemons.value = []
      return
    }
    
    try {
      const { getPokemonById } = usePokemonApi()
      const promises = pokemonIds.map(id => 
        getPokemonById(id).catch((err) => {
          console.error(`Error loading pokemon ${id}:`, err)
          return null
        })
      )
      
      const results = await Promise.all(promises)
      console.log('Pokemon results:', results)
      
      teamPokemons.value = results.filter(p => p !== null) as Pokemon[]
      console.log('Team pokemons set:', teamPokemons.value.length)
      
    } catch (error) {
      console.error('Error loading team pokemons:', error)
      teamPokemons.value = []
    }
  }

  // Pobierz drużynę z bazy
  const loadTeam = async () => {
    console.log('=== loadTeam START ===')
    console.log('auth.user:', auth.user?.value)
    
    if (!auth.user?.value) {
      console.log('No user, clearing teams')
      teams.value = []
      teamPokemons.value = []
      error.value = ''
      return
    }
    
    isLoading.value = true
    error.value = ''
    
    try {
      console.log('Fetching /api/teams/my...')
      const data = await $fetch<TeamResponse>('/api/teams/my')
      console.log('Team response from API:', data)
      
      if (data.error) {
        error.value = data.message || 'Błąd ładowania drużyny'
        teams.value = []
        teamPokemons.value = []
      } else {
        teams.value = data.teams || []
        console.log('Teams set:', teams.value)
        
        // Załaduj dane pokemonów dla drużyny
        if (teams.value.length > 0 && teams.value[0].pokemons.length > 0) {
          console.log('Loading pokemons for team:', teams.value[0].pokemons)
          await loadTeamPokemons(teams.value[0].pokemons)
        } else {
          console.log('No pokemons in team')
          teamPokemons.value = []
        }
      }
      
    } catch (error: any) {
      console.error('Error loading team:', error)
      error.value = 'Nie udało się załadować drużyny'
      teams.value = []
      teamPokemons.value = []
    } finally {
      isLoading.value = false
      console.log('=== loadTeam END ===')
      console.log('Team pokemons:', teamPokemons.value)
    }
  }

  // Dodaj do drużyny
  const addToTeam = async (pokemonId: number) => {
    console.log('addToTeam called with:', pokemonId)
    
    if (!auth.user?.value) {
      return { success: false, message: 'Musisz być zalogowany' }
    }

    // Sprawdź lokalny stan (tymczasowo)
    if (teams.value.length === 0) {
      teams.value = [{
        id: Date.now(),
        name: 'Moja Drużyna',
        pokemons: []
      }]
    }
    
    const activeTeam = teams.value[0]
    
    // Sprawdź limit 6
    if (activeTeam.pokemons.length >= 6) {
      return { success: false, message: 'Drużyna może mieć maksymalnie 6 pokemonów' }
    }
    
    // Sprawdź czy już jest w drużynie
    if (activeTeam.pokemons.includes(pokemonId)) {
      return { success: false, message: 'Ten pokemon jest już w drużynie' }
    }
    
    isLoading.value = true
    
    try {
      console.log('Sending to API...')
      const data = await $fetch('/api/teams/add', {
        method: 'POST',
        body: { pokemonId }
      })
      
      console.log('API response:', data)
      
      // Odśwież lokalny stan
      await loadTeam()
      
      return { 
        success: true, 
        message: data.message || 'Pokemon dodany do drużyny' 
      }
    } catch (error: any) {
      console.error('Error adding to team:', error)
      
      // Fallback: dodaj lokalnie
      activeTeam.pokemons.push(pokemonId)
      await loadTeamPokemons(activeTeam.pokemons)
      
      return { 
        success: true, 
        message: 'Pokemon dodany lokalnie (API błąd)' 
      }
    } finally {
      isLoading.value = false
    }
  }

  // Usuń z drużyny
  const removeFromTeam = async (pokemonId: number) => {
    console.log('removeFromTeam called with:', pokemonId)
    
    if (!auth.user?.value) return { success: false }

    isLoading.value = true
    
    try {
      await $fetch('/api/teams/remove', {
        method: 'POST',
        body: { pokemonId }
      })
      
      // Odśwież lokalny stan
      await loadTeam()
      
      return { success: true, message: 'Pokemon usunięty z drużyny' }
    } catch (error: any) {
      console.error('Error removing from team:', error)
      
      // Fallback: usuń lokalnie
      if (teams.value[0]) {
        teams.value[0].pokemons = teams.value[0].pokemons.filter(id => id !== pokemonId)
        teamPokemons.value = teamPokemons.value.filter(p => p.id !== pokemonId)
      }
      
      return { success: true, message: 'Pokemon usunięty lokalnie' }
    } finally {
      isLoading.value = false
    }
  }

  // Sprawdź czy pokemon jest w drużynie
  const isInTeam = (pokemonId: number) => {
    if (teams.value.length === 0 || !teams.value[0]) return false
    return teams.value[0].pokemons.includes(pokemonId)
  }

  // Pobierz typy pokemonów w drużynie
  const getAllTypes = () => {
    const allPokemonTypes = [
      'normal', 'fire', 'water', 'electric', 'grass', 'ice',
      'fighting', 'poison', 'ground', 'flying', 'psychic',
      'bug', 'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'
    ]

    const teamTypes = new Set<string>()
    teamPokemons.value.forEach(pokemon => {
      pokemon.types?.forEach(type => {
        teamTypes.add(type.type.name)
      })
    })

    return allPokemonTypes.map(type => ({
      type,
      active: teamTypes.has(type)
    }))
  }

  // Oblicz statystyki drużyny
  const teamStats = computed(() => {
    if (teamPokemons.value.length === 0) {
      console.log('No team pokemons for stats')
      return null
    }
    
    console.log('Calculating stats for:', teamPokemons.value.length, 'pokemons')
    
    const stats = {
      totalHP: 0,
      totalAttack: 0,
      totalDefense: 0,
      totalSpeed: 0,
      averageLevel: 0
    }
    
    teamPokemons.value.forEach(pokemon => {
      pokemon.stats?.forEach(stat => {
        switch (stat.stat.name) {
          case 'hp': stats.totalHP += stat.base_stat; break
          case 'attack': stats.totalAttack += stat.base_stat; break
          case 'defense': stats.totalDefense += stat.base_stat; break
          case 'speed': stats.totalSpeed += stat.base_stat; break
        }
      })
    })
    
    console.log('Team stats:', stats)
    return stats
  })

  // Auto-ładowanie przy zmianie autoryzacji
  watch(() => auth.user?.value, (user) => {
    console.log('auth.user changed:', user)
    if (user) {
      loadTeam()
    } else {
      teams.value = []
      teamPokemons.value = []
      error.value = ''
    }
  }, { immediate: true })

  return {
    // Dane drużyny
    teams: readonly(teams),
    teamPokemons: readonly(teamPokemons),
    isLoading,
    error,
    
    // Główna drużyna (dla kompatybilności z istniejącym kodem)
    team: computed(() => teamPokemons.value),
    
    // Metody
    loadTeam,
    addToTeam,
    removeFromTeam,
    isInTeam,
    getAllTypes,
    teamStats,
    teamCount
  }
}