<script setup lang="ts">
useHead({ title: 'About | StudentSpace' })
const router = useRouter()
</script>

<template>
  <div>
    <p class="eyebrow text-muted">A shared space for learning</p>
    <h1 class="display mt-4 max-w-3xl text-5xl leading-tight sm:text-6xl">Built from small parts.<br><span class="italic text-muted">Made to work together.</span></h1>
    <p class="mt-6 max-w-2xl text-base leading-7 text-muted">StudentSpace is a simple student information website. It introduces students and their interests through a consistent, reusable interface.</p>
    <section class="mt-9 grid gap-5 sm:grid-cols-3" aria-label="About this website">
      <InfoCard title="Meet our students" description="Browse sample student profiles, including their course, year level, and learning interests." />
      <InfoCard title="Explore different paths" description="Use the year filters to discover students at different stages of their learning journey." />
      <InfoCard title="One connected experience" description="Shared navigation and footer components make moving between the directory and this page familiar." />
    </section>
    <section class="mt-9 rounded-[24px] border border-ink/10 bg-[#e9efdf] p-7 sm:p-9" aria-labelledby="featured-heading">
      <div class="grid items-center gap-8 md:grid-cols-2"><div><p class="eyebrow text-muted">A familiar face</p><h2 id="featured-heading" class="display mt-3 text-4xl">Learning starts<br>with curiosity.</h2><p class="mt-4 text-sm leading-6 text-muted">This featured profile uses the same StudentCard component as the directory, with its information passed through props.</p><div class="mt-6 flex flex-wrap gap-3"><AppButton label="Explore students" color="dark" @click="router.push('/')" /><AppButton label="Meet first-year students" color="green" @click="router.push('/?year=1')" /></div></div><StudentCard name="Erick Paul Espina" student-id="DEMO-001" course="BS Information Technology" year="3rd year" interest="Web development & computer systems" color="green" /></div>
      <p class="mt-5 text-xs text-muted">Sample profile for this classroom activity.</p>
    </section>
  </div>
</template>
