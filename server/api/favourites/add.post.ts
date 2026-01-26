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
    
    const favourite = await prisma.favourite.create({
      data: {
        userId: parseInt(userId),
        pokemonId: body.pokemonId
      }
    })
    
    return { success: true, favourite }
  } catch (error: any) {
    if (error.code === 'P2002') { // Unique constraint violation
      throw createError({
        statusCode: 400,
        message: 'Pokemon już jest w ulubionych'
      })
    }
    throw createError({
      statusCode: 500,
      message: error.message || 'Wystąpił błąd'
    })
  }
})