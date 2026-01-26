import { prisma } from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  try {
    const userId = getCookie(event, 'user_id')
    
    if (!userId) {
      return { favourites: [] }
    }
    
    const favourites = await prisma.favourite.findMany({
      where: { userId: parseInt(userId) },
      select: { pokemonId: true }
    })
    
    return { 
      favourites: favourites.map(f => f.pokemonId)
    }
  } catch (error) {
    console.error('Error fetching favourites:', error)
    return { favourites: [] }
  }
})