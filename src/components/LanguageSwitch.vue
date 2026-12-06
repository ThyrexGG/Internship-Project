<template>
  <div class="lang-switch" role="group" :aria-label="t('common.language')">
    <button type="button" class="lang-btn" :class="{ active: locale === 'en' }" :aria-pressed="locale === 'en'" @click="setLocale('en')">EN</button>
    <button type="button" class="lang-btn" :class="{ active: locale === 'km' }" :aria-pressed="locale === 'km'" lang="km" @click="setLocale('km')">ខ្មែរ</button>
    <span v-if="locale === 'km'" class="lang-note" role="note">{{ t('common.khmerNote') }}</span>
  </div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { setLocale } from '../i18n'

const { t, locale } = useI18n()
</script>

<style scoped>
.lang-switch {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  position: relative;
}

.lang-btn {
  min-width: 38px;
  padding: 5px 10px;
  border: 1px solid rgba(92, 78, 78, 0.35);
  border-radius: 50px;
  background: rgba(255, 255, 255, 0.85);
  color: #5C4E4E;
  font: inherit;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
}

.lang-btn.active {
  background: #5C4E4E;
  border-color: #5C4E4E;
  color: #fff;
}

.lang-note {
  flex-basis: 100%;
  max-width: 260px;
  padding: 6px 10px;
  border-radius: 10px;
  background: #FEF3C7;
  color: #92400E;
  font-size: 0.72rem;
  line-height: 1.4;
}
</style>
