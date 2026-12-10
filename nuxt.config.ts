import tailwindcss from '@tailwindcss/vite'
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || '',
      apiPrefix: process.env.NUXT_PUBLIC_API_PREFIX || '/api/v1'
    }
  },
  css: ['~/assets/css/main.css'],
  vite: { plugins: [tailwindcss()] },
  app: { head: { htmlAttrs: { lang: 'en' }, title: 'Northfield School Files', meta: [{ name: 'description', content: 'Browse and organize school files in the Northfield workspace.' }], link: [{ rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' }] } }
})
