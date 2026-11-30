<template>
  <main class="listing-missing">
    <div class="lm-box" :role="status === 'loading' ? 'status' : 'alert'">
      <template v-if="status === 'loading'">
        <span class="lm-spinner" aria-hidden="true" />
        <p>Loading the listing...</p>
      </template>
      <template v-else>
        <h1>{{ status === 'error' ? 'We could not load this listing' : 'Listing not found' }}</h1>
        <p>
          {{ status === 'error'
            ? 'Check your internet connection and try again.'
            : 'It may have been removed, or the link may be wrong.' }}
        </p>
        <div class="lm-actions">
          <button v-if="status === 'error'" type="button" class="lm-btn" @click="emit('retry')">Try again</button>
          <router-link to="/search" class="lm-btn" :class="{ secondary: status === 'error' }">See all listings</router-link>
        </div>
      </template>
    </div>
  </main>
</template>

<script setup>
/* global defineProps, defineEmits */
defineProps({
  status: { type: String, required: true } // 'loading' | 'missing' | 'error'
})
const emit = defineEmits(['retry'])
</script>

<style scoped>
.listing-missing {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
  background: #FAF8F5;
  color: #2A2421;
  font-family: var(--font-body, 'DM Sans', sans-serif);
}
.lm-box { text-align: center; max-width: 420px; display: flex; flex-direction: column; align-items: center; gap: 12px; }
.lm-box h1 { margin: 0; font-size: 1.5rem; }
.lm-box p { margin: 0; color: #5C4E4E; line-height: 1.5; }
.lm-actions { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; margin-top: 8px; }
.lm-btn {
  border: 1.5px solid #5C4E4E;
  background: #5C4E4E;
  color: #fff;
  border-radius: 12px;
  padding: 10px 18px;
  font: inherit;
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;
}
.lm-btn.secondary { background: #fff; color: #5C4E4E; }
.lm-spinner {
  width: 28px; height: 28px; border-radius: 50%;
  border: 3px solid #EDE8E3; border-top-color: #5C4E4E;
  animation: lm-spin 0.8s linear infinite;
}
@keyframes lm-spin { to { transform: rotate(360deg); } }
</style>
