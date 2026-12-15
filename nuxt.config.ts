import tailwindcss from '@tailwindcss/vite'
export default defineNuxtConfig({
  modules: ['@pinia/nuxt'],
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE ?? 'https://ite-18-backend.onrender.com',
      apiPrefix: process.env.NUXT_PUBLIC_API_PREFIX || '/api'
    }
  },
  css: ['~/assets/css/main.css'],
  vite: { plugins: [tailwindcss()], ssr: { noExternal: ['unctx'] } },
  app: { head: { htmlAttrs: { lang: 'en' }, title: 'Student School Forms File Management System', meta: [{ name: 'description', content: 'Manage student profiles and school form records.' }], link: [{ rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' }] } }
})
