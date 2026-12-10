<script setup lang="ts">
defineProps<{ title: string; description: string }>()
</script>

<template>
  <article class="rounded-2xl border border-ink/10 bg-white p-6">
    <span aria-hidden="true" class="text-lg text-muted">↗</span>
    <h3 class="mt-3 font-semibold">{{ title }}</h3>
    <p class="mt-2 text-sm leading-6 text-muted">{{ description }}</p>
  </article>
</template>
