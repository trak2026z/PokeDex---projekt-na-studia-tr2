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
    
    await prisma.favourite.delete({
      where: {
        userId_pokemonId: {
          userId: parseInt(userId),
          pokemonId: body.pokemonId
        }
      }
    })
    
    return { success: true }
  } catch (error) {
    throw createError({
      statusCode: 500,
      message: 'Wystąpił błąd'
    })
  }
})