<template>
  <div class="flex min-h-screen flex-col">
    <a href="#main" class="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">Skip to content</a>
    <!-- The layout reuses these two components on every page. -->
    <AppHeader />
    <main id="main" class="mx-auto w-full max-w-6xl flex-1 px-6 py-10 sm:px-10 sm:py-12"><slot /></main>
    <AppFooter />
  </div>
</template>
