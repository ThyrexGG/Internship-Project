<template>
  <!-- Privacy at a glance (Privacy Policy page) -->
  <section v-if="variant === 'glance'" class="ph-glance" aria-labelledby="ph-glance-title">
    <h2 id="ph-glance-title" class="ph-title">Privacy at a glance</h2>
    <p class="ph-lead">The short version. The full policy is below.</p>
    <ul class="ph-grid">
      <li v-for="item in glance" :key="item.title">
        <button type="button" class="ph-tile" @click="emit('jump', item.target)">
          <span class="ph-mark" :class="item.tone" aria-hidden="true">
            <span v-if="item.label" class="ph-mark-label">{{ item.label }}</span>
            <svg v-else width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path v-for="(d, i) in ICONS[item.icon]" :key="i" :d="d" />
            </svg>
          </span>
          <span class="ph-tile-body">
            <strong>{{ item.title }}</strong>
            <span>{{ item.body }}</span>
          </span>
        </button>
      </li>
    </ul>
  </section>

  <!-- Short notice next to the sign-up form -->
  <div v-else-if="variant === 'signup'" class="ph-signup" role="note" aria-label="How we use your data">
    <ul>
      <li>
        <span class="ph-mark small warn" aria-hidden="true"><span class="ph-mark-label">18+</span></span>
        <span>Adults only. We check your date of birth to confirm this and <strong>do not save it</strong>.</span>
      </li>
      <li>
        <span class="ph-mark small good" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path v-for="(d, i) in ICONS.shield" :key="i" :d="d" /></svg>
        </span>
        <span>We keep your name, email and role to run your account. <strong>We never sell your data.</strong></span>
      </li>
    </ul>
    <router-link to="/privacy" target="_blank" class="ph-link">Read the Privacy Policy</router-link>
  </div>

  <!-- Banner shown at the ID upload step -->
  <div v-else-if="variant === 'id'" class="ph-id" :class="idMode" role="note" aria-label="How your ID is handled">
    <span class="ph-mark good" aria-hidden="true">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path v-for="(d, i) in ICONS.lock" :key="i" :d="d" /></svg>
    </span>
    <div class="ph-id-body">
      <strong>{{ idNotice.headline }}</strong>
      <ul>
        <li v-for="p in idNotice.points" :key="p">{{ p }}</li>
      </ul>
    </div>
  </div>

  <!-- Thin row of marks for the site footer -->
  <ul v-else-if="variant === 'strip'" class="ph-strip" aria-label="Privacy summary">
    <li><span class="ph-chip warn">18+</span> Adults only</li>
    <li>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path v-for="(d, i) in ICONS.tagOff" :key="i" :d="d" /></svg>
      We never sell your data
    </li>
    <li>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path v-for="(d, i) in ICONS.lock" :key="i" :d="d" /></svg>
      Demo ID only while testing
    </li>
  </ul>
</template>

<script setup>
/* global defineProps, defineEmits */
import { computed } from 'vue'
import { KYC_MODE, ID_PRIVACY } from '../config/legal'

// variant: 'glance' | 'signup' | 'id' | 'strip' (used in the template)
defineProps({
  variant: { type: String, default: 'glance' }
})
const emit = defineEmits(['jump'])

// Simple stroke icons (24x24). Kept as path data so no raw HTML is rendered.
const ICONS = {
  lock: ['M5 11h14v10H5z', 'M8 11V7a4 4 0 0 1 8 0v4'],
  shield: ['M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z', 'M9 12l2 2 4-4'],
  tagOff: ['M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z', 'M3 21L21 3'],
  idCard: ['M3 5h18v14H3z', 'M14 9h4', 'M14 13h4', 'M7 10.5a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0', 'M6.5 16c.5-1.5 1.5-2 2.5-2s2 .5 2.5 2'],
  eye: ['M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  clock: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v5l3 2'],
  userCheck: ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M17 11l2 2 4-4']
}

// Each tile jumps to the matching section of the full policy (ids are set in LegalView).
const glance = [
  { label: '18+', tone: 'warn', title: 'Adults only', body: 'We check your age at sign-up and do not save your date of birth.', target: 'sec-children' },
  { icon: 'tagOff', tone: 'good', title: 'We never sell your data', body: 'No ads. Used only to run HomeSweet.', target: 'sec-collect' },
  { icon: 'idCard', tone: 'info', title: 'Demo ID only while testing', body: 'Never upload your real ID. Your ID photo stays on your device.', target: 'sec-kyc' },
  { icon: 'eye', tone: 'info', title: 'You choose what others see', body: 'Profile fields are visible to signed-in users. Share only what you are happy with.', target: 'sec-who' },
  { icon: 'clock', tone: 'info', title: 'Test data is wiped', body: 'Deleted when you delete your account or the course project ends.', target: 'sec-keep' },
  { icon: 'userCheck', tone: 'good', title: 'Your rights', body: 'Ask to see, fix, export or delete your data. Withdraw consent any time.', target: 'sec-choices' }
]

const idMode = computed(() => (KYC_MODE === 'live' ? 'live' : 'test'))
const idNotice = computed(() => ID_PRIVACY[idMode.value])
</script>

<style scoped>
/* Marks: round badges that carry an icon or a short label such as "18+" */
.ph-mark {
  flex: none;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #F2EDE9;
  color: #5C4E4E;
}
.ph-mark.good { background: #DCFCE7; color: #166534; }
.ph-mark.warn { background: #FEF3C7; color: #78350F; }
.ph-mark.info { background: #E8EEF9; color: #1E3A8A; }
.ph-mark.small { width: 30px; height: 30px; border-radius: 9px; }
.ph-mark-label { font-weight: 800; font-size: 0.8rem; letter-spacing: 0.01em; }
.ph-mark.small .ph-mark-label { font-size: 0.68rem; }

/* Privacy at a glance */
.ph-glance {
  background: #fff;
  border: 1px solid var(--color-border, #ede8e3);
  border-radius: var(--radius-xl, 18px);
  padding: 20px 16px;
  margin-bottom: 20px;
}
.ph-title {
  font-family: var(--font-serif, Georgia, serif);
  font-size: 1.35rem;
  margin: 0 0 2px;
  color: var(--color-text-primary, #2A2421);
}
.ph-lead { margin: 0 0 14px; font-size: 0.875rem; color: #6B5D5D; }
.ph-grid {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: 1fr;
  gap: 10px;
}
.ph-tile {
  width: 100%;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  text-align: left;
  font: inherit;
  padding: 12px;
  border: 1px solid var(--color-border, #ede8e3);
  border-radius: 14px;
  background: #FDFCFB;
  cursor: pointer;
  transition: border-color 0.15s, box-shadow 0.15s, transform 0.15s;
}
.ph-tile:hover { border-color: #5C4E4E; box-shadow: 0 4px 12px rgba(42, 36, 33, 0.08); transform: translateY(-1px); }
.ph-tile:focus-visible { outline: 3px solid #5C4E4E; outline-offset: 2px; }
.ph-tile-body { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.ph-tile-body strong { font-size: 0.92rem; color: #2A2421; }
.ph-tile-body span { font-size: 0.82rem; line-height: 1.45; color: #5C4E4E; }

/* Sign-up notice */
.ph-signup {
  background: #FAF8F5;
  border: 1px solid #EDE8E3;
  border-radius: 12px;
  padding: 10px 12px;
  margin: 0 0 16px;
}
.ph-signup ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.ph-signup li { display: flex; align-items: flex-start; gap: 10px; font-size: 0.78rem; line-height: 1.45; color: #5C4E4E; }
.ph-link { display: inline-block; margin-top: 8px; font-size: 0.78rem; font-weight: 600; color: #473B3B; text-decoration: underline; }

/* ID step banner */
.ph-id {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  background: #F0FDF4;
  border: 1px solid #BBF7D0;
  border-radius: 14px;
  padding: 12px 14px;
  margin: 0 0 20px;
  color: #14532D;
}
.ph-id.live { background: #EFF6FF; border-color: #BFDBFE; color: #1E3A8A; }
.ph-id.live .ph-mark { background: #DBEAFE; color: #1E3A8A; }
.ph-id-body { min-width: 0; }
.ph-id-body strong { display: block; font-size: 0.92rem; margin-bottom: 4px; }
.ph-id-body ul { margin: 0; padding-left: 18px; }
.ph-id-body li { font-size: 0.82rem; line-height: 1.5; }

/* Footer strip */
.ph-strip {
  list-style: none;
  margin: 6px 0 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 6px 14px;
  font-size: 0.78rem;
  color: #5C4E4E;
}
.ph-strip li { display: inline-flex; align-items: center; gap: 5px; }
.ph-chip { font-weight: 800; font-size: 0.68rem; padding: 1px 6px; border-radius: 6px; }
.ph-chip.warn { background: #FEF3C7; color: #78350F; }

@media (min-width: 640px) {
  .ph-glance { padding: 24px; }
  .ph-grid { grid-template-columns: 1fr 1fr; }
}
</style>
