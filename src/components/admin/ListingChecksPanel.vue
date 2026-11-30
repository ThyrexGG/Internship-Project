<template>
  <div class="lc-panel">
    <header class="lc-head">
      <div>
        <h2 class="lc-title">Listing checks</h2>
        <p class="lc-sub">
          Record what you have confirmed about each listing. The Trust Score is worked out from these checks, so only
          mark something as confirmed once you have seen the evidence. Landlords cannot change them.
        </p>
      </div>
      <button type="button" class="lc-btn" :disabled="loading" @click="load">{{ loading ? 'Loading...' : 'Refresh' }}</button>
    </header>

    <p v-if="error" class="lc-error" role="alert">{{ error }}</p>
    <p v-else-if="!loading && !listings.length" class="lc-empty">No real listings yet. Sample listings are not checked here.</p>
    <p v-if="reportError" class="lc-error" role="alert">{{ reportError }}</p>

    <ul class="lc-list">
      <li v-for="item in listings" :key="item.id" class="lc-item">
        <div class="lc-row">
          <div class="lc-main">
            <strong class="lc-name">{{ item.name || 'Untitled listing' }}</strong>
            <span class="lc-meta">{{ item.location || 'No location' }} · ${{ item.price || '?' }}/month</span>
            <span class="lc-meta">Owner account: {{ ownerLabel(item) }}</span>
            <details v-if="reports[item.id]" class="lc-reports">
              <summary>{{ reports[item.id].length }} {{ reports[item.id].length === 1 ? 'report' : 'reports' }} from users</summary>
              <ul>
                <li v-for="r in reports[item.id]" :key="r.id">
                  {{ r.date }}: {{ r.reason }}<template v-if="r.details"> ({{ r.details }})</template>
                </li>
              </ul>
            </details>
          </div>
          <TrustBadge :property="withDraft(item)" variant="chip" />
          <button type="button" class="lc-btn" :aria-expanded="openId === item.id" @click="toggle(item)">
            {{ openId === item.id ? 'Close' : 'Review' }}
          </button>
        </div>

        <form v-if="openId === item.id" class="lc-form" @submit.prevent="save(item)">
          <fieldset>
            <legend>Landlord</legend>
            <label><input v-model="draft.landlord" type="radio" value="unverified" /> Not confirmed</label>
            <label><input v-model="draft.landlord" type="radio" value="verified" /> Identity confirmed</label>
            <small>Account status: <b>{{ ownerStatus[ownerId(item)] || 'unknown' }}</b>. Only confirm after reviewing their ID in Verifications.</small>
          </fieldset>

          <fieldset>
            <legend>Listing</legend>
            <label><input v-model="draft.listing" type="radio" value="unchecked" /> Not checked</label>
            <label><input v-model="draft.listing" type="radio" value="checked" /> Checked</label>
            <label class="lc-inline">
              How it was checked
              <select v-model="draft.method" :disabled="draft.listing !== 'checked'">
                <option value="documents">Documents (title / authority to let)</option>
                <option value="visit">In-person visit</option>
                <option value="both">Documents and a visit</option>
              </select>
            </label>
          </fieldset>

          <label class="lc-inline">
            Note for the team (not shown to users)
            <input v-model="draft.note" type="text" maxlength="200" placeholder="e.g. Visited 21 Nov, title deed seen" />
          </label>

          <div class="lc-actions">
            <button type="submit" class="lc-btn primary" :disabled="saving">{{ saving ? 'Saving...' : 'Save checks' }}</button>
            <button type="button" class="lc-btn" @click="openId = ''">Cancel</button>
          </div>
        </form>
      </li>
    </ul>
  </div>
</template>

<script setup>
/* global defineEmits */
import { ref, reactive, onMounted } from 'vue'
import { collection, getDocs, getDoc, doc, updateDoc, query, where } from 'firebase/firestore'
import { db, auth } from '../../firebase'
import TrustBadge from '../TrustBadge.vue'
import { groupReports } from '../../services/reports'

const emit = defineEmits(['saved'])

const listings = ref([])
const ownerStatus = reactive({})
const loading = ref(false)
const saving = ref(false)
const error = ref('')
const openId = ref('')
const draft = reactive({ landlord: 'unverified', listing: 'unchecked', method: 'documents', note: '' })
const reports = ref({}) // { propertyId: [reports] }
const reportError = ref('')

async function loadReports() {
  reportError.value = ''
  try {
    const snap = await getDocs(query(collection(db, 'notifications'), where('targetRole', '==', 'admin')))
    reports.value = groupReports(snap.docs.map(d => ({ id: d.id, ...d.data() })))
  } catch (err) {
    console.warn('Reports load notice:', err.code || err.message)
    reportError.value = 'User reports could not be loaded.'
  }
}

const ownerId = p => p.ownerId || p.userId || p.landlordId || ''
const ownerLabel = p => ownerId(p) ? `${ownerId(p).slice(0, 8)}...` : 'none recorded'

// The chip shows the draft while a row is open, so the effect of a change is visible before saving
function withDraft(item) {
  if (openId.value !== item.id) return item
  return { ...item, verification: { landlord: draft.landlord, listing: draft.listing, method: draft.method } }
}

async function load() {
  loading.value = true
  error.value = ''
  loadReports()
  try {
    const snap = await getDocs(collection(db, 'properties'))
    listings.value = snap.docs.map(d => ({ id: d.id, ...d.data() }))
    // Look up each owner's account verification status as a hint for the admin
    const ids = [...new Set(listings.value.map(ownerId).filter(Boolean))]
    await Promise.all(ids.map(async uid => {
      try {
        const u = await getDoc(doc(db, 'users', uid))
        ownerStatus[uid] = u.exists() ? (u.data().verificationStatus || 'unverified') : 'no account found'
      } catch (e) {
        ownerStatus[uid] = 'unknown'
      }
    }))
  } catch (err) {
    console.error('Listing checks load error:', err)
    error.value = 'Could not load listings. Check that you are signed in as an administrator.'
  } finally {
    loading.value = false
  }
}

function toggle(item) {
  if (openId.value === item.id) { openId.value = ''; return }
  const v = item.verification || {}
  draft.landlord = v.landlord === 'verified' ? 'verified' : 'unverified'
  draft.listing = v.listing === 'checked' ? 'checked' : 'unchecked'
  draft.method = v.method || 'documents'
  draft.note = v.note || ''
  openId.value = item.id
}

async function save(item) {
  saving.value = true
  error.value = ''
  const verification = {
    landlord: draft.landlord,
    listing: draft.listing,
    method: draft.listing === 'checked' ? draft.method : null,
    note: draft.note.trim(),
    checkedBy: auth.currentUser?.email || 'admin',
    checkedAt: new Date().toISOString()
  }
  try {
    await updateDoc(doc(db, 'properties', item.id), { verification })
    item.verification = verification
    openId.value = ''
    emit('saved', item.id)
  } catch (err) {
    console.error('Listing check save error:', err)
    error.value = 'Could not save. Only administrators can record checks, and the new security rules must be deployed.'
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.lc-panel { max-width: 920px; color: #2A2421; }
.lc-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; margin-bottom: 16px; flex-wrap: wrap; }
.lc-title { margin: 0 0 4px; font-size: 1.4rem; }
.lc-sub { margin: 0; font-size: 0.9rem; line-height: 1.5; color: #5C4E4E; max-width: 62ch; }
.lc-error { padding: 10px 12px; border-radius: 10px; background: #FEE2E2; color: #7F1D1D; font-size: 0.875rem; }
.lc-empty { color: #6B5D5D; }
.lc-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
.lc-item { border: 1px solid #E5E0DA; border-radius: 14px; background: #fff; padding: 12px 14px; }
.lc-row { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.lc-main { flex: 1; min-width: 200px; display: flex; flex-direction: column; gap: 2px; }
.lc-name { font-size: 0.95rem; }
.lc-meta { font-size: 0.78rem; color: #6B5D5D; }
.lc-reports { font-size: 0.8rem; color: #7F1D1D; margin-top: 4px; }
.lc-reports summary { cursor: pointer; font-weight: 700; }
.lc-reports ul { margin: 6px 0 0; padding-left: 18px; line-height: 1.5; }
.lc-form { margin-top: 12px; padding-top: 12px; border-top: 1px solid #EDE8E3; display: flex; flex-direction: column; gap: 12px; }
.lc-form fieldset { border: 1px solid #EDE8E3; border-radius: 10px; padding: 8px 12px; display: flex; flex-wrap: wrap; gap: 6px 18px; align-items: center; }
.lc-form legend { font-size: 0.78rem; font-weight: 700; padding: 0 6px; color: #5C4E4E; }
.lc-form label { font-size: 0.875rem; display: inline-flex; align-items: center; gap: 6px; }
.lc-form small { flex-basis: 100%; font-size: 0.75rem; color: #6B5D5D; }
.lc-inline { flex-direction: column; align-items: flex-start !important; gap: 4px !important; font-size: 0.78rem !important; color: #5C4E4E; }
.lc-inline input, .lc-inline select { font: inherit; padding: 8px 10px; border: 1px solid #D6CEC6; border-radius: 8px; min-width: 260px; max-width: 100%; }
.lc-actions { display: flex; gap: 8px; }
.lc-btn { font: inherit; font-size: 0.85rem; padding: 8px 14px; border-radius: 10px; border: 1px solid #D6CEC6; background: #fff; color: #2A2421; cursor: pointer; }
.lc-btn.primary { background: #5C4E4E; color: #fff; border-color: #5C4E4E; }
.lc-btn:disabled { opacity: 0.6; cursor: not-allowed; }
.lc-btn:focus-visible { outline: 3px solid #5C4E4E; outline-offset: 2px; }
</style>
