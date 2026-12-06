<template>
  <div class="report-listing">
    <p v-if="sent" class="rl-done" role="status">Thank you. Our team will look at this listing.</p>

    <button v-else-if="!open" type="button" class="rl-link" @click="open = true">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
        <path d="M4 22V4M4 4h13l-2 4 2 4H4" />
      </svg>
      Report this listing
    </button>

    <form v-else class="rl-form" @submit.prevent="send">
      <fieldset class="rl-reasons">
        <legend>What is wrong with this listing?</legend>
        <label v-for="r in REPORT_REASONS" :key="r">
          <input v-model="reason" type="radio" name="report-reason" :value="r" />
          {{ r }}
        </label>
      </fieldset>

      <label class="rl-details">
        More details (optional)
        <textarea v-model="details" rows="3" :maxlength="REPORT_DETAILS_MAX" />
      </label>

      <p v-if="error" class="rl-error" role="alert">{{ error }}</p>

      <div class="rl-actions">
        <button type="submit" class="rl-send" :disabled="busy">{{ busy ? 'Sending...' : 'Send report' }}</button>
        <button type="button" class="rl-link" @click="open = false">Cancel</button>
      </div>
    </form>
  </div>
</template>

<script setup>
/* global defineProps */
import { ref } from 'vue'
import { collection, addDoc } from 'firebase/firestore'
import { db, auth } from '../firebase'
import { buildNotification } from '../services/notifications'
import { buildReport, REPORT_REASONS, REPORT_DETAILS_MAX } from '../services/reports'

const props = defineProps({
  property: { type: Object, required: true }
})

const open = ref(false)
const sent = ref(false)
const busy = ref(false)
const reason = ref('')
const details = ref('')
const error = ref('')

async function send () {
  error.value = ''
  if (!auth.currentUser) {
    error.value = 'Please sign in to send a report.'
    return
  }
  let report
  try {
    report = buildReport(props.property, reason.value, details.value, auth.currentUser.uid)
  } catch (err) {
    error.value = err.message
    return
  }
  busy.value = true
  try {
    await addDoc(collection(db, 'notifications'), buildNotification({ ...report, senderId: auth.currentUser.uid }))
    sent.value = true
  } catch (err) {
    console.warn('Report not sent:', err.code || err.message)
    error.value = 'We could not send your report. Please try again.'
  } finally {
    busy.value = false
  }
}
</script>

<style scoped>
.report-listing { margin-top: 10px; font-size: 0.875rem; color: #5C4E4E; }
.rl-link {
  display: inline-flex; align-items: center; gap: 6px;
  background: none; border: none; padding: 4px 0;
  font: inherit; font-weight: 600; color: #5C4E4E;
  text-decoration: underline; cursor: pointer;
}
.rl-form {
  display: flex; flex-direction: column; gap: 12px;
  max-width: 460px; background: #fff;
  border: 1px solid #EDE8E3; border-radius: 14px; padding: 14px;
}
.rl-reasons { border: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.rl-reasons legend { font-weight: 700; color: #2A2421; padding: 0; margin-bottom: 8px; }
.rl-reasons label { display: flex; gap: 8px; align-items: flex-start; line-height: 1.4; }
.rl-details { display: flex; flex-direction: column; gap: 4px; font-weight: 600; }
.rl-details textarea {
  font: inherit; font-weight: 400; border: 1.5px solid #E2E8F0; border-radius: 10px; padding: 8px 10px; resize: vertical;
}
.rl-error { margin: 0; color: #B91C1C; font-weight: 600; }
.rl-done { margin: 0; color: #166534; font-weight: 600; }
.rl-actions { display: flex; gap: 14px; align-items: center; }
.rl-send {
  background: #5C4E4E; color: #fff; border: none; border-radius: 10px;
  padding: 9px 16px; font: inherit; font-weight: 700; cursor: pointer;
}
.rl-send:disabled { opacity: 0.6; cursor: wait; }
</style>
