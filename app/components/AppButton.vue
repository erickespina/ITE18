<script setup lang="ts">
// Props let each parent choose the same button's label and appearance.
withDefaults(defineProps<{
  label: string
  color?: 'green' | 'dark' | 'light'
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
}>(), { color: 'green', type: 'button', disabled: false })

// Complete Tailwind class names ensure every color is included in the build.
const colors = {
  green: 'border-leaf bg-leaf text-ink hover:bg-[#c7e59b]',
  dark: 'border-ink bg-ink text-white hover:bg-[#355345]',
  light: 'border-ink/15 bg-white text-ink hover:bg-paper'
}
</script>

<template>
  <!-- Native click events and attributes pass through to this root button. -->
  <button :type="type" :disabled="disabled" :class="colors[color]" class="inline-flex items-center justify-center rounded-full border px-5 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50">{{ label }}</button>
</template>
