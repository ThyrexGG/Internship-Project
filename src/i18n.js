import { createI18n } from 'vue-i18n'
import en from './locales/en.json'
import km from './locales/km.json'

export const LOCALES = ['en', 'km']
const STORAGE_KEY = 'homesweet.language'

// English unless the visitor chose Khmer before (the Khmer text is machine-written and not yet checked)
function savedLocale () {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return LOCALES.includes(value) ? value : 'en'
  } catch (err) {
    return 'en'
  }
}

export const i18n = createI18n({
  legacy: false,
  locale: savedLocale(),
  fallbackLocale: 'en',
  messages: { en, km }
})

function applyLanguage (locale) {
  document.documentElement.lang = locale
}
applyLanguage(i18n.global.locale.value)

export function setLocale (locale) {
  if (!LOCALES.includes(locale)) return
  i18n.global.locale.value = locale
  applyLanguage(locale)
  try {
    localStorage.setItem(STORAGE_KEY, locale)
  } catch (err) {
    // The choice just lasts until the page is closed
  }
}

// For script code outside components
export const t = (key, params, plural) => (plural === undefined ? i18n.global.t(key, params || {}) : i18n.global.t(key, params || {}, plural))
