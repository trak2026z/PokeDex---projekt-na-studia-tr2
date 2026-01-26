import { prisma } from '../../utils/prisma'


export default defineEventHandler(async (event) => {
  try {
    const userId = getCookie(event, 'user_id')
    
    if (!userId) {
      return {
        success: false,
        message: 'Not authenticated'
      }
    }
    
    const user = await prisma.user.findUnique({
      where: { id: parseInt(userId) },
      select: {
        id: true,
        login: true,
        email: true,
        createdAt: true,
        updatedAt: true,
        favourites: {
          select: {
            pokemonId: true
          }
        },
        teams: {
          select: {
            id: true,
            name: true,
            pokemons: true
          }
        }
      }
    })
    
    if (!user) {
      deleteCookie(event, 'user_id')
      return {
        success: false,
        message: 'User not found'
      }
    }
    
    return {
      success: true,
      user
    }
    
  } catch (error: any) {
    console.error('Auth check error:', error)
    return {
      success: false,
      message: error.message || 'Internal server error'
    }
  }
})