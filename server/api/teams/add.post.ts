import { prisma } from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const userId = getCookie(event, 'user_id')
    
    if (!userId) {
      throw createError({
        statusCode: 401,
        message: 'Musisz być zalogowany'
      })
    }
    
    const pokemonId = parseInt(body.pokemonId)
    
    // Znajdź aktywną drużynę użytkownika (pierwszą)
    const userTeams = await prisma.team.findMany({
      where: { userId: parseInt(userId) }
    })
    
    let activeTeam = userTeams[0]
    
    // Jeśli użytkownik nie ma drużyny, utwórz nową
    if (!activeTeam) {
      activeTeam = await prisma.team.create({
        data: {
          name: 'Moja Drużyna',
          pokemons: [],
          userId: parseInt(userId)
        }
      })
    }
    
    // Sprawdź czy drużyna ma już 6 pokemonów
    if (activeTeam.pokemons.length >= 6) {
      throw createError({
        statusCode: 400,
        message: 'Drużyna może mieć maksymalnie 6 pokemonów'
      })
    }
    
    // Sprawdź czy pokemon już jest w drużynie
    if (activeTeam.pokemons.includes(pokemonId)) {
      throw createError({
        statusCode: 400,
        message: 'Ten pokemon jest już w drużynie'
      })
    }
    
    // Dodaj pokemona do drużyny
    const updatedTeam = await prisma.team.update({
      where: { id: activeTeam.id },
      data: {
        pokemons: [...activeTeam.pokemons, pokemonId]
      }
    })
    
    return { 
      success: true, 
      team: updatedTeam,
      message: 'Pokemon dodany do drużyny'
    }
    
  } catch (error: any) {
    console.error('Error adding to team:', error)
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || 'Wystąpił błąd'
    })
  }
})