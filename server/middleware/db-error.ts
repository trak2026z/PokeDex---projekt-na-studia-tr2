export default defineEventHandler(async (event) => {
  // Ten middleware sprawdza błędy połączenia z bazą
  try {
    // Test połączenia z bazą
    const prisma = await import('~/server/utils/prisma').then(m => m.default || m.prisma)
    await prisma.$queryRaw`SELECT 1`
  } catch (error) {
    console.error('Database connection error:', error)
    
    // Dla endpointów API, zwróć czytelny błąd
    if (event.path.startsWith('/api/')) {
      throw createError({
        statusCode: 503,
        message: 'Błąd połączenia z bazą danych. Sprawdź czy PostgreSQL jest uruchomiony.'
      })
    }
  }
})