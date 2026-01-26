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
    
    // Znajdź aktywną drużynę użytkownika
    const userTeams = await prisma.team.findMany({
      where: { userId: parseInt(userId) }
    })
    
    const activeTeam = userTeams[0]
    
    if (!activeTeam) {
      throw createError({
        statusCode: 404,
        message: 'Nie znaleziono drużyny'
      })
    }
    
    // Sprawdź czy pokemon jest w drużynie
    if (!activeTeam.pokemons.includes(pokemonId)) {
      throw createError({
        statusCode: 400,
        message: 'Ten pokemon nie jest w drużynie'
      })
    }
    
    // Usuń pokemona z drużyny
    const updatedTeam = await prisma.team.update({
      where: { id: activeTeam.id },
      data: {
        pokemons: activeTeam.pokemons.filter(id => id !== pokemonId)
      }
    })
    
    return { 
      success: true, 
      team: updatedTeam,
      message: 'Pokemon usunięty z drużyny'
    }
    
  } catch (error: any) {
    console.error('Error removing from team:', error)
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || 'Wystąpił błąd'
    })
  }
})