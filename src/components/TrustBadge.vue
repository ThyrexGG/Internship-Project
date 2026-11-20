<template>
  <!-- Small pill for listing cards -->
  <span v-if="variant === 'chip'" class="tb-chip" :class="trust.level" :title="chipTitle">
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path v-for="(d, i) in ICON[trust.level]" :key="i" :d="d" />
    </svg>
    <template v-if="trust.sample">Sample listing</template>
    <template v-else>
      <strong>Trust {{ trust.score }}</strong>
      <span class="tb-chip-label">{{ trust.label }}</span>
    </template>
  </span>

  <!-- Full explanation for the listing page -->
  <section v-else class="tb-panel" :class="trust.level" aria-labelledby="tb-panel-title">
    <header class="tb-head">
      <div class="tb-score" aria-hidden="true">
        <span v-if="!trust.sample" class="tb-score-num">{{ trust.score }}</span>
        <svg v-else width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path v-for="(d, i) in ICON.sample" :key="i" :d="d" />
        </svg>
      </div>
      <div>
        <h3 id="tb-panel-title" class="tb-title">
          {{ trust.sample ? 'Sample listing' : `Trust score ${trust.score} out of ${trust.max}` }}
        </h3>
        <p class="tb-level">{{ trust.sample ? 'Made-up example for demonstration. It has not been checked.' : trust.label }}</p>
      </div>
    </header>

    <ul v-if="!trust.sample" class="tb-list">
      <li v-for="item in trust.items" :key="item.key" :class="{ ok: item.ok, partial: item.partial }">
        <span class="tb-mark" aria-hidden="true">{{ item.ok ? '✓' : item.partial ? '◐' : '○' }}</span>
        <span class="tb-item-text">
          {{ item.label }}
          <small v-if="item.note && (item.ok || item.partial || item.points === 0)">{{ item.note }}</small>
        </span>
        <span class="tb-points">{{ item.points }}/{{ item.max }}</span>
        <span class="tb-sr">{{ item.ok ? 'done' : item.partial ? 'partly done' : 'not done' }}</span>
      </li>
    </ul>

    <p class="tb-note">
      The trust score shows what HomeSweet has been able to confirm. It is not a guarantee and it is not a review of
      the property. Always view a room in person and confirm the landlord's identity before you pay anything.
    </p>
  </section>
</template>

<script setup>
/* global defineProps */
import { computed } from 'vue'
import { computeTrustScore } from '../services/trustScore'

const props = defineProps({
  property: { type: Object, default: () => ({}) },
  // 'chip' (listing cards) or 'panel' (listing page)
  variant: { type: String, default: 'chip' }
})

const trust = computed(() => computeTrustScore(props.property))

const chipTitle = computed(() => trust.value.sample
  ? 'A made-up example listing'
  : `Trust score ${trust.value.score} out of ${trust.value.max}: ${trust.value.label}`)

// Different shapes per level so the meaning does not depend on colour alone
const ICON = {
  high: ['M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z', 'M9 12l2 2 4-4'],
  medium: ['M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z', 'M9 12h6'],
  low: ['M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z', 'M12 9v4', 'M12 16h.01'],
  sample: ['M3 5h18v14H3z', 'M3 10h18']
}
</script>

<style scoped>
/* ── chip ── */
.tb-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 0.72rem;
  line-height: 1.5;
  white-space: nowrap;
  border: 1px solid transparent;
}
.tb-chip strong { font-weight: 700; }
.tb-chip-label { font-weight: 500; }
.tb-chip.high { background: #DCFCE7; color: #14532D; border-color: #86EFAC; }
.tb-chip.medium { background: #FEF3C7; color: #78350F; border-color: #FCD34D; }
.tb-chip.low { background: #F3F4F6; color: #374151; border-color: #D1D5DB; }
.tb-chip.sample { background: #EEF2FF; color: #3730A3; border-color: #C7D2FE; }

/* ── panel ── */
.tb-panel {
  border: 1px solid #E5E0DA;
  border-radius: 16px;
  background: #fff;
  padding: 16px 18px;
  margin: 16px 0;
  color: #2A2421;
}
.tb-head { display: flex; align-items: center; gap: 14px; margin-bottom: 10px; }
.tb-score {
  flex: none;
  width: 52px;
  height: 52px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 1.25rem;
}
.tb-panel.high .tb-score { background: #DCFCE7; color: #14532D; }
.tb-panel.medium .tb-score { background: #FEF3C7; color: #78350F; }
.tb-panel.low .tb-score { background: #F3F4F6; color: #374151; }
.tb-panel.sample .tb-score { background: #EEF2FF; color: #3730A3; }
.tb-title { margin: 0; font-size: 1rem; }
.tb-level { margin: 2px 0 0; font-size: 0.85rem; color: #5C4E4E; }
.tb-list { list-style: none; margin: 0 0 12px; padding: 0; display: flex; flex-direction: column; gap: 6px; }
.tb-list li { display: flex; align-items: flex-start; gap: 10px; font-size: 0.875rem; color: #6B5D5D; }
.tb-list li.ok { color: #14532D; }
.tb-list li.partial { color: #78350F; }
.tb-mark { flex: none; width: 18px; text-align: center; font-weight: 700; }
.tb-item-text { flex: 1; min-width: 0; }
.tb-item-text small { display: block; font-size: 0.75rem; color: #6B5D5D; }
.tb-points { flex: none; font-variant-numeric: tabular-nums; font-size: 0.8rem; }
.tb-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.tb-note { margin: 0; font-size: 0.78rem; line-height: 1.5; color: #6B5D5D; border-top: 1px solid #EDE8E3; padding-top: 10px; }
</style>
