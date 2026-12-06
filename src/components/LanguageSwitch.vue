<template>
  <div class="lang">
    <button
      ref="trigger"
      type="button"
      class="lang-trigger"
      aria-haspopup="menu"
      :aria-expanded="open"
      :aria-label="t('common.language')"
      @click="toggle"
    >
      <svg class="lang-globe" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18" />
        <path d="M12 3c2.6 2.6 3.9 5.6 3.9 9s-1.3 6.4-3.9 9c-2.6-2.6-3.9-5.6-3.9-9S9.4 5.6 12 3z" />
      </svg>
      <span class="lang-code" :class="{ khmer: locale === 'km' }" :lang="locale">{{ locale === 'km' ? 'ខ្មែរ' : 'EN' }}</span>
      <svg class="lang-chevron" :class="{ up: open }" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
    </button>

    <!-- Moved to the page body so no header can clip it or shift it -->
    <Teleport to="body">
      <div v-if="open" class="lang-layer" @click="close">
        <div ref="menu" class="lang-menu" role="menu" :style="menuStyle" :aria-label="t('common.language')" @click.stop>
          <button type="button" role="menuitemradio" :aria-checked="locale === 'en'" class="lang-item" :class="{ on: locale === 'en' }" @click="choose('en')">
            <span class="lang-name">English</span>
            <svg v-if="locale === 'en'" class="lang-tick" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>
          </button>
          <button type="button" role="menuitemradio" :aria-checked="locale === 'km'" class="lang-item" :class="{ on: locale === 'km' }" lang="km" @click="choose('km')">
            <span class="lang-name khmer">ភាសាខ្មែរ</span>
            <svg v-if="locale === 'km'" class="lang-tick" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>
          </button>
          <p v-if="locale === 'km'" class="lang-note" role="note">{{ t('common.khmerNote') }}</p>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import { setLocale } from '../i18n'

const { t, locale } = useI18n()

const open = ref(false)
const trigger = ref(null)
const menuStyle = ref({})

const MENU_WIDTH = 248

function place () {
  const el = trigger.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const width = Math.min(MENU_WIDTH, window.innerWidth - 16)
  const left = Math.max(8, Math.min(rect.right - width, window.innerWidth - width - 8))
  menuStyle.value = { top: `${Math.round(rect.bottom + 8)}px`, left: `${Math.round(left)}px`, width: `${width}px` }
}

function close () {
  open.value = false
  window.removeEventListener('resize', close)
  window.removeEventListener('keydown', onKey)
}

function onKey (event) {
  if (event.key === 'Escape') {
    close()
    trigger.value?.focus()
  }
}

function toggle () {
  if (open.value) return close()
  place()
  open.value = true
  window.addEventListener('resize', close)
  window.addEventListener('keydown', onKey)
}

function choose (code) {
  setLocale(code)
  // Khmer keeps the menu open so the "not checked yet" note is read. English closes it.
  if (code === 'en') close()
}

onBeforeUnmount(close)
</script>

<style scoped>
.lang { display: inline-flex; position: relative; }

.lang-trigger {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 40px;
  padding: 0 12px 0 11px;
  border: 1px solid var(--color-border, #EDE8E3);
  border-radius: 50px;
  background: #fff;
  color: var(--color-text-primary, #2A2421);
  font-family: 'DM Sans', 'Noto Sans Khmer', sans-serif;
  font-size: 0.86rem;
  font-weight: 600;
  line-height: 1;
  cursor: pointer;
  box-shadow: 0 1px 3px rgba(42, 36, 33, 0.05);
  transition: background 0.15s, border-color 0.15s;
  white-space: nowrap;
}
.lang-trigger:hover { background: #F4EDEA; border-color: var(--color-primary, #5C4E4E); }
.lang-trigger:focus-visible { outline: 3px solid #D4912A; outline-offset: 2px; }
.lang-globe { flex: none; color: var(--color-primary, #5C4E4E); }
.lang-chevron { flex: none; opacity: 0.6; transition: transform 0.15s; }
.lang-chevron.up { transform: rotate(180deg); }
/* Khmer letters need more size and room than Latin letters to read well */
.lang-code.khmer { font-family: 'Noto Sans Khmer', 'Khmer UI', 'Leelawadee UI', sans-serif; font-size: 0.98rem; font-weight: 600; line-height: 1.2; padding-top: 1px; }

@media (max-width: 560px) {
  .lang-trigger { height: 38px; padding: 0 10px 0 9px; gap: 5px; }
}
@media (prefers-reduced-motion: reduce) {
  .lang-chevron, .lang-trigger { transition: none; }
}
</style>

<!-- The menu lives in <body>, so it needs rules that are not scoped to this component -->
<style>
.lang-layer { position: fixed; inset: 0; z-index: 4000; }
.lang-menu {
  position: fixed;
  padding: 6px;
  border: 1px solid #EDE8E3;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 12px 32px rgba(42, 36, 33, 0.16), 0 2px 6px rgba(42, 36, 33, 0.06);
  font-family: 'DM Sans', 'Noto Sans Khmer', sans-serif;
  color: #2A2421;
}
.lang-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  min-height: 46px;
  padding: 8px 12px;
  border: none;
  border-radius: 11px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 0.95rem;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
}
.lang-item:hover { background: #F4EDEA; }
.lang-item.on { background: #F2EDE9; }
.lang-item:focus-visible { outline: 3px solid #D4912A; outline-offset: -3px; }
.lang-name.khmer { font-family: 'Noto Sans Khmer', 'Khmer UI', 'Leelawadee UI', sans-serif; font-size: 1.05rem; line-height: 1.6; }
.lang-tick { flex: none; color: #5C4E4E; }
.lang-note {
  margin: 6px 4px 4px;
  padding: 10px 12px;
  border-radius: 11px;
  background: #FEF3C7;
  color: #7C3E0A;
  font-size: 0.8rem;
  font-weight: 500;
  line-height: 1.55;
}
</style>
