<template>
  <header class="border-b border-ink/10 bg-paper">
    <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-5 px-6 py-5 sm:px-10">
      <NuxtLink to="/" class="flex items-center gap-3" aria-label="StudentSpace home">
        <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-ink text-lg font-bold text-leaf">s.</span>
        <span class="text-lg font-semibold tracking-tight">StudentSpace<span class="block text-[10px] font-normal tracking-[.15em] text-muted">LEARN. CONNECT. GROW.</span></span>
      </NuxtLink>
      <nav aria-label="Main navigation" class="flex gap-1 rounded-full border border-ink/10 bg-white p-1 text-sm">
        <NuxtLink to="/" class="rounded-full px-5 py-2 text-muted hover:bg-paper" exact-active-class="!bg-ink !text-white" :aria-current="$route.path === '/' ? 'page' : undefined">Students</NuxtLink>
        <NuxtLink to="/about" class="rounded-full px-5 py-2 text-muted hover:bg-paper" exact-active-class="!bg-ink !text-white" :aria-current="$route.path === '/about' ? 'page' : undefined">About</NuxtLink>
      </nav>
    </div>
  </header>
</template>
