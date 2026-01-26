import { prisma } from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  try {
    const userId = getCookie(event, 'user_id')
    
    if (!userId) {
      return { teams: [] }
    }
    
    // Pobierz drużyny użytkownika
    const teams = await prisma.team.findMany({
      where: { userId: parseInt(userId) },
      select: { 
        id: true,
        name: true,
        pokemons: true
      }
    })
    
    // Jeśli użytkownik nie ma żadnej drużyny, utwórz domyślną
    if (teams.length === 0) {
      const defaultTeam = await prisma.team.create({
        data: {
          name: 'Moja Drużyna',
          pokemons: [],
          userId: parseInt(userId)
        },
        select: {
          id: true,
          name: true,
          pokemons: true
        }
      })
      return { teams: [defaultTeam] }
    }
    
    return { teams }
  } catch (error) {
    console.error('Error fetching teams:', error)
    return { teams: [] }
  }
})