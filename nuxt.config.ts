export default defineNuxtConfig({
  compatibilityDate: '2026-01-13',
  ssr: false,
  
  // Ważne dla Prisma
  nitro: {
    externals: {
      inline: ['@prisma/client']
    }
  },
  
  vite: {
    optimizeDeps: {
      exclude: ['@prisma/client', '.prisma']
    }
  },
  
  modules: [
    '@nuxtjs/tailwindcss'
  ],
  
  // Wyłącz type checking dla Prisma
  typescript: {
    strict: false,
    typeCheck: false
  }
})