<script setup lang="ts">
// Every StudentCard receives its own student data from the parent page.
const props = defineProps<{
  name: string
  studentId: string
  course: string
  year: string
  interest: string
  color?: 'green' | 'blue' | 'peach'
}>()
const initials = computed(() => props.name.split(' ').filter(Boolean).map(part => part[0]).slice(0, 2).join(''))
const avatarColors = {
  green: 'bg-[#e4efcf] text-[#48613a]',
  blue: 'bg-[#dce9ee] text-[#476579]',
  peach: 'bg-[#f3e1d3] text-[#926544]'
}
</script>

<template>
  <article class="flex h-full flex-col rounded-[24px] border border-ink/10 bg-white p-7">
    <div class="flex items-center justify-between">
      <span :class="avatarColors[color || 'green']" class="flex h-16 w-16 items-center justify-center rounded-2xl text-xl font-semibold" aria-hidden="true">{{ initials }}</span>
      <span class="rounded-full border border-ink/10 px-3 py-1 text-[10px] font-medium tracking-wider text-muted">{{ year }}</span>
    </div>
    <p class="eyebrow mt-7 text-muted">{{ studentId }}</p>
    <h2 class="mt-2 text-xl font-semibold tracking-tight">{{ name }}</h2>
    <p class="mt-2 text-sm leading-6 text-muted">{{ course }}</p>
    <div class="mt-6 flex-1 border-t border-ink/10 pt-5"><p class="eyebrow text-muted">Interested in</p><p class="mt-2 text-sm">{{ interest }}</p></div>
  </article>
</template>
