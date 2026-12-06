<template>
  <div class="rm-page">
    <header class="rm-header">
      <div class="rm-header-inner">
        <button type="button" class="rm-back" aria-label="Go back" @click="goBack">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
        </button>
        <div class="rm-title">
          <h1>Find a roommate</h1>
          <p>Matched on how you live, not on who you are</p>
        </div>
      </div>
    </header>

    <main class="rm-main">
      <div v-if="state === 'loading'" class="rm-loading" role="status">
        <span class="rm-spinner" aria-hidden="true"></span> Loading…
      </div>

      <section v-else-if="state === 'signedOut'" class="rm-card rm-center">
        <h2>Sign in first</h2>
        <p class="rm-muted">Roommate matching is for signed-in students.</p>
        <button type="button" class="rm-btn primary" @click="$router.push('/login')">Sign in</button>
      </section>

      <div v-else-if="state === 'error'" class="rm-banner error" role="alert">
        <span>Something went wrong. Check your connection and try again.</span>
        <button type="button" class="rm-btn small" @click="load">Try again</button>
      </div>

      <template v-else>
        <div v-if="message" class="rm-banner" role="status">{{ message }}</div>

        <!-- Not joined yet: explain, then ask -->
        <section v-if="!mine" class="rm-card rm-intro">
          <h2>Find someone who lives like you</h2>
          <ol class="rm-steps">
            <li><b>1</b><span>Answer five quick questions about your habits</span></li>
            <li><b>2</b><span>See students ranked by how well you fit</span></li>
            <li><b>3</b><span>Chat only after you both say yes</span></li>
          </ol>
          <div class="rm-privacy">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V8a4 4 0 018 0v3" /></svg>
            <p>
              Other students who joined see only your <strong>first name and these five answers</strong>.
              Gender, relationship status and nationality are never used or shown. You can leave and delete your answers at any time.
              <router-link to="/privacy">Privacy Policy</router-link>
            </p>
          </div>
        </section>

        <!-- Joined: short summary instead of a big form -->
        <section v-else class="rm-card rm-summary">
          <div class="rm-summary-top">
            <div>
              <h2>You are in roommate matching</h2>
              <p class="rm-muted">Other students who joined can see these answers.</p>
            </div>
            <button v-if="!editing" type="button" class="rm-btn small" @click="editing = true">Edit</button>
          </div>
          <ul class="rm-chips" aria-label="Your answers">
            <li v-for="habit in habitList" :key="habit.key" class="rm-chip mine">
              <span>{{ habit.short }}</span>{{ answerLabel(habit.key, mine[habit.key]) }}
            </li>
          </ul>
          <button type="button" class="rm-leave" :disabled="saving" @click="leave">Leave and delete my habits</button>
        </section>

        <!-- Requests waiting for my answer -->
        <section v-if="incoming.length" class="rm-card" aria-labelledby="rm-req">
          <h2 id="rm-req">Requests to you <span class="rm-count">{{ incoming.length }}</span></h2>
          <ul class="rm-list">
            <li v-for="item in incoming" :key="item.id" class="rm-person">
              <span class="rm-avatar" aria-hidden="true">{{ initial(item.name) }}</span>
              <div class="rm-person-main">
                <strong>{{ item.name }}</strong>
                <span class="rm-muted">wants to be your roommate</span>
              </div>
              <div class="rm-person-actions">
                <button type="button" class="rm-btn primary small" :disabled="busyId === item.id" @click="respond(item, 'accepted')">Accept</button>
                <button type="button" class="rm-btn small" :disabled="busyId === item.id" @click="respond(item, 'declined')">Decline</button>
              </div>
            </li>
          </ul>
        </section>

        <!-- Both agreed: chat is open -->
        <section v-if="matched.length" class="rm-card" aria-labelledby="rm-match">
          <h2 id="rm-match">Your matches <span class="rm-count">{{ matched.length }}</span></h2>
          <ul class="rm-list">
            <li v-for="item in matched" :key="item.uid" class="rm-person">
              <span class="rm-avatar ok" aria-hidden="true">{{ initial(item.name) }}</span>
              <div class="rm-person-main">
                <strong>{{ item.name }}</strong>
                <span class="rm-muted">You both agreed</span>
              </div>
              <div class="rm-person-actions">
                <button type="button" class="rm-btn primary small" @click="openChat(item)">Open chat</button>
              </div>
            </li>
          </ul>
        </section>

        <!-- Suggestions -->
        <section v-if="mine" class="rm-card" aria-labelledby="rm-sug">
          <h2 id="rm-sug">Students with similar habits</h2>
          <div v-if="!suggestions.length" class="rm-empty">
            <p><strong>Nobody else has joined yet.</strong></p>
            <p class="rm-muted">When another student joins, they will appear here, best match first.</p>
          </div>
          <ul class="rm-list">
            <li v-for="entry in suggestions" :key="entry.profile.uid" class="rm-suggestion">
              <div class="rm-suggestion-head">
                <span class="rm-avatar" aria-hidden="true">{{ initial(entry.profile.displayName) }}</span>
                <div class="rm-person-main">
                  <strong>{{ entry.profile.displayName }}</strong>
                  <span class="rm-score">{{ entry.score }}% match</span>
                </div>
              </div>
              <div class="rm-meter" role="img" :aria-label="`${entry.score} percent match`"><span :style="{ width: entry.score + '%' }"></span></div>
              <ul class="rm-chips" aria-label="How you compare">
                <li v-for="key in entry.same" :key="'s' + key" class="rm-chip same"><span aria-hidden="true">✓</span> Same {{ labelOf(key) }}</li>
                <li v-for="key in entry.differ" :key="'d' + key" class="rm-chip differ">Different {{ labelOf(key) }}</li>
              </ul>
              <div class="rm-suggestion-foot">
                <span v-if="entry.state === 'sent'" class="rm-status">Request sent. Waiting for an answer.</span>
                <span v-else-if="entry.state === 'declined'" class="rm-status">Declined</span>
                <button v-else type="button" class="rm-btn primary" :disabled="busyId === entry.profile.uid" @click="ask(entry.profile)">Ask to be roommates</button>
              </div>
            </li>
          </ul>
          <p v-if="suggestions.length" class="rm-fine">You can chat with someone only after you both agree.</p>
        </section>

        <!-- The questions -->
        <section v-if="!mine || editing" class="rm-card" aria-labelledby="rm-q">
          <div class="rm-form-head">
            <h2 id="rm-q">{{ mine ? 'Change your habits' : 'Your habits' }}</h2>
            <span class="rm-progress" aria-live="polite">{{ answeredCount }} of 5 answered</span>
          </div>
          <div class="rm-progress-bar" aria-hidden="true"><span :style="{ width: answeredCount * 20 + '%' }"></span></div>

          <form class="rm-form" @submit.prevent="save">
            <fieldset v-for="habit in habitList" :key="habit.key" class="rm-q" :class="{ done: !!form[habit.key] }">
              <legend>{{ habit.question }}</legend>
              <div class="rm-options" :class="'n' + habit.options.length">
                <label v-for="option in habit.options" :key="option.value" class="rm-option">
                  <input v-model="form[habit.key]" type="radio" :name="'rm-' + habit.key" :value="String(option.value)" required>
                  <span class="rm-option-face">
                    {{ option.label }}
                    <small v-if="option.hint">{{ option.hint }}</small>
                  </span>
                </label>
              </div>
              <div v-if="habit.key === 'cleanliness'" class="rm-scale-ends" aria-hidden="true"><span>Relaxed</span><span>Very tidy</span></div>
            </fieldset>

            <div class="rm-submit">
              <button type="submit" class="rm-btn primary big" :disabled="saving || answeredCount < 5">
                {{ saving ? 'Saving…' : mine ? 'Save my habits' : 'Join roommate matching' }}
              </button>
              <button v-if="mine" type="button" class="rm-btn big" :disabled="saving" @click="cancelEdit">Cancel</button>
              <p v-if="answeredCount < 5" class="rm-fine">Answer all five to continue.</p>
            </div>
          </form>

        </section>
      </template>
    </main>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { auth, db } from '../../firebase'
import { collection, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, query, where, limit } from 'firebase/firestore'
import { HABITS, HABIT_KEYS, buildRoommateProfile, rankMatches, matchState, requestId, chatIdFor } from '../../services/roommateMatch'
import { notifyUser } from '../../services/notifications'
import { accountName } from '../../services/session'
import { goBackOr } from '../../services/navigation'

const router = useRouter()

// 'loading' | 'ready' | 'signedOut' | 'error'
const state = ref('loading')
const message = ref('')
const saving = ref(false)
const busyId = ref('')
const editing = ref(false)
const mine = ref(null)
const others = ref([])
const requests = ref([])
const names = ref({})
const form = reactive({ sleep: '', cleanliness: '', smoking: '', noise: '', study: '' })

const LABELS = { sleep: 'sleep time', cleanliness: 'tidiness', smoking: 'smoking habit', noise: 'noise level', study: 'study time' }
const SHORT = { sleep: 'Sleep', cleanliness: 'Tidiness', smoking: 'Smoking', noise: 'Noise', study: 'Study' }
const QUESTIONS = {
  sleep: 'When do you usually go to sleep?',
  cleanliness: 'How tidy do you keep shared space?',
  smoking: 'Smoking at home',
  noise: 'How much noise is fine at home?',
  study: 'When do you study best?'
}
const OPTION_LABELS = {
  sleep: { early: ['Early', 'before 10 pm'], middle: ['Middle', '10 pm to midnight'], late: ['Late', 'after midnight'] },
  cleanliness: { 1: ['1'], 2: ['2'], 3: ['3'], 4: ['4'], 5: ['5'] },
  smoking: { no: ['No smoking'], outside: ['Only outside'], yes: ['Smokes indoors'] },
  noise: { quiet: ['Quiet'], some: ['Some is fine'], lively: ['Lively'] },
  study: { morning: ['Morning'], afternoon: ['Afternoon'], evening: ['Evening'], night: ['Night'] }
}
const habitList = HABIT_KEYS.map(key => ({
  key,
  short: SHORT[key],
  question: QUESTIONS[key],
  options: HABITS[key].map(value => ({ value, label: OPTION_LABELS[key][value][0], hint: OPTION_LABELS[key][value][1] || '' }))
}))
const labelOf = key => LABELS[key]
const answerLabel = (key, value) => {
  const entry = OPTION_LABELS[key][value]
  if (!entry) return ''
  return key === 'cleanliness' ? `${value} of 5` : entry[0]
}
const initial = name => (String(name || '?').trim()[0] || '?').toUpperCase()
const answeredCount = computed(() => HABIT_KEYS.filter(key => form[key] !== '' && form[key] !== null && form[key] !== undefined).length)

const uid = () => auth.currentUser?.uid || ''

const suggestions = computed(() => {
  if (!mine.value) return []
  return rankMatches(mine.value, others.value).map(entry => ({
    ...entry,
    state: matchState(uid(), entry.profile.uid, requests.value)
  })).filter(entry => entry.state !== 'matched' && entry.state !== 'received')
})

const incoming = computed(() => requests.value
  .filter(r => r.toUid === uid() && r.status === 'pending')
  .map(r => ({ id: r.id, uid: r.fromUid, name: names.value[r.fromUid] || 'A student', request: r })))

const matched = computed(() => {
  const seen = new Set()
  return requests.value
    .filter(r => r.status === 'accepted')
    .map(r => (r.fromUid === uid() ? r.toUid : r.fromUid))
    .filter(other => !seen.has(other) && seen.add(other))
    .map(other => ({ uid: other, name: names.value[other] || 'Your match' }))
})

function goBack () {
  goBackOr(router, '/home')
}

function fillForm () {
  for (const key of HABIT_KEYS) form[key] = mine.value ? String(mine.value[key]) : ''
}

function cancelEdit () {
  fillForm()
  editing.value = false
}

async function load () {
  state.value = 'loading'
  try {
    await auth.authStateReady()
    if (!uid()) {
      state.value = 'signedOut'
      return
    }
    const [own, everyone, sent, received] = await Promise.all([
      getDoc(doc(db, 'roommate_profiles', uid())),
      getDocs(query(collection(db, 'roommate_profiles'), where('optedIn', '==', true), limit(100))),
      getDocs(query(collection(db, 'roommate_matches'), where('fromUid', '==', uid()))),
      getDocs(query(collection(db, 'roommate_matches'), where('toUid', '==', uid())))
    ])
    mine.value = own.exists() && own.data().optedIn ? own.data() : null
    fillForm()
    others.value = everyone.docs.map(d => d.data())
    requests.value = [...sent.docs, ...received.docs].map(d => ({ id: d.id, ...d.data() }))
    const map = {}
    for (const p of others.value) map[p.uid] = p.displayName
    names.value = map
    // Someone who asked me but has since left still needs a name
    for (const r of requests.value) {
      if (r.fromName && !names.value[r.fromUid]) names.value[r.fromUid] = r.fromName
      if (r.toName && !names.value[r.toUid]) names.value[r.toUid] = r.toName
    }
    state.value = 'ready'
  } catch (err) {
    console.warn('Roommate matching not loaded:', err.code || err.message)
    state.value = 'error'
  }
}

async function save () {
  saving.value = true
  message.value = ''
  try {
    const name = ((await accountName()) || '').split(' ')[0]
    const profile = buildRoommateProfile(uid(), name, { ...form, cleanliness: Number(form.cleanliness) })
    if (!profile) {
      message.value = 'Please answer all five questions.'
      return
    }
    await setDoc(doc(db, 'roommate_profiles', uid()), profile)
    message.value = 'Saved. You can now see and be seen by other students.'
    editing.value = false
    await load()
  } catch (err) {
    console.warn('Habits not saved:', err.code || err.message)
    message.value = 'Your habits were not saved. Please try again.'
  } finally {
    saving.value = false
  }
}

async function leave () {
  saving.value = true
  try {
    await deleteDoc(doc(db, 'roommate_profiles', uid()))
    for (const key of HABIT_KEYS) form[key] = ''
    editing.value = false
    message.value = 'Your habits were deleted.'
    await load()
  } catch (err) {
    console.warn('Habits not deleted:', err.code || err.message)
    message.value = 'Your habits were not deleted. Please try again.'
  } finally {
    saving.value = false
  }
}

async function ask (profile) {
  busyId.value = profile.uid
  message.value = ''
  try {
    const myName = (await accountName()) || mine.value.displayName
    await setDoc(doc(db, 'roommate_matches', requestId(uid(), profile.uid)), {
      fromUid: uid(),
      toUid: profile.uid,
      fromName: mine.value.displayName,
      toName: profile.displayName,
      status: 'pending',
      createdAt: new Date().toISOString()
    })
    try {
      await notifyUser(profile.uid, { type: 'system', title: 'Roommate request', desc: `${myName} would like to be your roommate. Open Find a roommate to answer.` })
    } catch (err) {
      console.warn('Request notice not sent:', err.code || err.message)
    }
    await load()
  } catch (err) {
    console.warn('Request not sent:', err.code || err.message)
    message.value = 'Your request was not sent. Please try again.'
  } finally {
    busyId.value = ''
  }
}

async function respond (item, status) {
  busyId.value = item.id
  message.value = ''
  try {
    await updateDoc(doc(db, 'roommate_matches', item.id), { status, respondedAt: new Date().toISOString() })
    if (status === 'accepted') {
      // Both have now agreed, so the chat is created and opens
      const myName = mine.value.displayName
      await setDoc(doc(db, 'chats', chatIdFor(uid(), item.uid)), {
        participants: [uid(), item.uid],
        participantNames: { [uid()]: myName, [item.uid]: item.name },
        lastMessage: 'You are matched as roommates. Say hello!',
        updatedAt: new Date().toISOString()
      }, { merge: true })
      try {
        await notifyUser(item.uid, { type: 'system', title: 'Roommate match', desc: `${myName} accepted. You can chat now.` })
      } catch (err) {
        console.warn('Answer notice not sent:', err.code || err.message)
      }
    }
    await load()
  } catch (err) {
    console.warn('Answer not saved:', err.code || err.message)
    message.value = 'Your answer was not saved. Please try again.'
  } finally {
    busyId.value = ''
  }
}

function openChat (item) {
  router.push({ path: '/chat', query: { userId: item.uid, contact: item.name } })
}

onMounted(load)
</script>

<style scoped>
.rm-page {
  min-height: 100vh;
  background: var(--color-bg-canvas, #FAF8F5);
  color: #2A2421;
  font-family: 'DM Sans', sans-serif;
}

/* Header */
.rm-header {
  position: sticky;
  top: 0;
  z-index: 20;
  background: #5C4E4E;
  color: #fff;
  padding-top: env(safe-area-inset-top, 0px);
}
.rm-header-inner {
  max-width: 720px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px max(16px, env(safe-area-inset-right, 0px)) 14px max(16px, env(safe-area-inset-left, 0px));
}
.rm-title { min-width: 0; }
.rm-title h1 { font-size: 1.2rem; font-weight: 700; margin: 0; line-height: 1.2; color: #fff; }
.rm-title p { margin: 2px 0 0; font-size: 0.78rem; color: rgba(255, 255, 255, 0.85); line-height: 1.3; }
.rm-back {
  flex: none;
  width: 40px; height: 40px;
  border: none; border-radius: 50%;
  background: rgba(255, 255, 255, 0.18);
  color: #fff;
  cursor: pointer;
  display: flex; align-items: center; justify-content: center;
}
.rm-back:hover { background: rgba(255, 255, 255, 0.28); }

/* Layout */
.rm-main {
  max-width: 720px;
  margin: 0 auto;
  padding: 18px max(16px, env(safe-area-inset-right, 0px)) calc(48px + env(safe-area-inset-bottom, 0px)) max(16px, env(safe-area-inset-left, 0px));
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.rm-card {
  background: #fff;
  border: 1px solid #EDE8E3;
  border-radius: 18px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(42, 36, 33, 0.05);
  min-width: 0;
}
.rm-card h2 { margin: 0 0 6px; font-size: 1.1rem; line-height: 1.3; text-wrap: balance; }
.rm-center { text-align: center; display: flex; flex-direction: column; align-items: center; gap: 8px; }
.rm-muted { color: #6B5D5D; font-size: 0.85rem; line-height: 1.4; margin: 0; }
.rm-fine { color: #6B5D5D; font-size: 0.8rem; margin: 12px 0 0; }
.rm-count {
  display: inline-block; min-width: 22px; padding: 1px 7px; margin-left: 6px;
  border-radius: 50px; background: #F2EDE9; color: #5C4E4E; font-size: 0.78rem; text-align: center; vertical-align: 2px;
}

.rm-loading { display: flex; align-items: center; gap: 10px; justify-content: center; padding: 40px 0; color: #6B5D5D; }
.rm-spinner { width: 18px; height: 18px; border: 2px solid #EDE8E3; border-top-color: #5C4E4E; border-radius: 50%; animation: rm-spin 0.8s linear infinite; }
@keyframes rm-spin { to { transform: rotate(360deg); } }
.rm-banner {
  display: flex; flex-wrap: wrap; align-items: center; gap: 10px; justify-content: space-between;
  padding: 12px 14px; border-radius: 12px; background: #ECFDF5; color: #065F46; font-size: 0.9rem;
}
.rm-banner.error { background: #FEE2E2; color: #991B1B; }

/* Intro */
.rm-intro h2 { font-size: 1.3rem; margin-bottom: 14px; }
.rm-steps { list-style: none; margin: 0 0 16px; padding: 0; display: grid; gap: 10px; }
.rm-steps li { display: flex; align-items: center; gap: 12px; font-size: 0.92rem; line-height: 1.35; }
.rm-steps b {
  flex: none; width: 28px; height: 28px; border-radius: 50%;
  background: #5C4E4E; color: #fff; font-size: 0.85rem;
  display: flex; align-items: center; justify-content: center;
}
.rm-privacy {
  display: flex; gap: 12px; align-items: flex-start;
  padding: 14px; border-radius: 14px; background: #F7F3EF; color: #5C4E4E;
}
.rm-privacy svg { flex: none; margin-top: 2px; }
.rm-privacy p { margin: 0; font-size: 0.84rem; line-height: 1.5; }
.rm-privacy a { color: #5C4E4E; font-weight: 600; white-space: nowrap; }

/* Summary */
.rm-summary-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 12px; }

/* Chips */
.rm-chips { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 6px; }
.rm-chip {
  display: inline-flex; align-items: center; gap: 5px;
  padding: 5px 11px; border-radius: 50px; font-size: 0.78rem; font-weight: 600;
  background: #F2EDE9; color: #5C4E4E;
}
.rm-chip.mine span { font-weight: 500; color: #6B5D5D; }
.rm-chip.mine span::after { content: ':'; }
.rm-chip.same { background: #ECFDF5; color: #047857; }
.rm-chip.differ { background: #F2EDE9; color: #6B5D5D; font-weight: 500; }

/* People lists */
.rm-list { list-style: none; margin: 12px 0 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
.rm-person {
  display: grid; grid-template-columns: auto 1fr; gap: 6px 12px; align-items: center;
  padding: 12px; border: 1px solid #EDE8E3; border-radius: 14px;
}
.rm-person-main { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.rm-person-main strong { overflow-wrap: anywhere; }
.rm-person-actions { grid-column: 1 / -1; display: flex; flex-wrap: wrap; gap: 8px; }
.rm-avatar {
  flex: none; width: 42px; height: 42px; border-radius: 50%;
  background: #5C4E4E; color: #fff; font-weight: 700;
  display: flex; align-items: center; justify-content: center;
}
.rm-avatar.ok { background: #047857; }

/* Suggestions */
.rm-suggestion { padding: 14px; border: 1px solid #EDE8E3; border-radius: 14px; display: flex; flex-direction: column; gap: 10px; }
.rm-suggestion-head { display: flex; align-items: center; gap: 12px; }
.rm-score { font-weight: 700; color: #047857; font-size: 0.95rem; }
.rm-meter { height: 8px; border-radius: 8px; background: #F2EDE9; overflow: hidden; }
.rm-meter span { display: block; height: 100%; border-radius: 8px; background: linear-gradient(90deg, #34D399, #047857); }
.rm-suggestion-foot { display: flex; }
.rm-suggestion-foot .rm-btn { flex: 1 1 auto; }
.rm-status { font-size: 0.85rem; color: #6B5D5D; padding: 8px 0; }
.rm-empty { padding: 18px 8px; text-align: center; }
.rm-empty p { margin: 0 0 4px; }

/* Questions */
.rm-form-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.rm-progress { font-size: 0.8rem; font-weight: 600; color: #5C4E4E; }
.rm-progress-bar { height: 6px; border-radius: 6px; background: #F2EDE9; overflow: hidden; margin: 6px 0 18px; }
.rm-progress-bar span { display: block; height: 100%; background: #5C4E4E; border-radius: 6px; transition: width 0.25s ease; }
.rm-form { display: flex; flex-direction: column; gap: 20px; }
.rm-q { border: 0; margin: 0; padding: 0; min-width: 0; }
.rm-q legend { padding: 0; margin-bottom: 10px; font-weight: 700; font-size: 0.95rem; }
/* Each question gets an even row: 3 across, 5 across for the scale, 2 x 2 for four choices */
.rm-options { display: grid; gap: 8px; }
.rm-options.n3 { grid-template-columns: repeat(3, 1fr); }
.rm-options.n4 { grid-template-columns: repeat(2, 1fr); }
.rm-options.n5 { grid-template-columns: repeat(5, 1fr); }
.rm-option { position: relative; display: block; cursor: pointer; }
.rm-option input { position: absolute; inset: 0; opacity: 0; width: 100%; height: 100%; margin: 0; cursor: pointer; }
.rm-option-face {
  min-height: 48px; padding: 8px 10px;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px;
  text-align: center; font-size: 0.9rem; font-weight: 600; line-height: 1.25;
  border: 1.5px solid #E2DAD3; border-radius: 12px; background: #FAF8F5; color: #2A2421;
  transition: border-color 0.15s, background 0.15s, color 0.15s;
}
.rm-option-face small { font-size: 0.72rem; font-weight: 500; color: #6B5D5D; }
.rm-option:hover .rm-option-face { border-color: #5C4E4E; }
.rm-option input:checked + .rm-option-face { background: #5C4E4E; border-color: #5C4E4E; color: #fff; }
.rm-option input:checked + .rm-option-face small { color: rgba(255, 255, 255, 0.8); }
.rm-option input:focus-visible + .rm-option-face { outline: 3px solid #D4912A; outline-offset: 2px; }
.rm-scale-ends { display: flex; justify-content: space-between; margin-top: 6px; font-size: 0.75rem; color: #6B5D5D; }

.rm-submit {
  position: sticky; bottom: 0; z-index: 5;
  display: flex; flex-wrap: wrap; gap: 8px; align-items: center;
  padding: 12px 0 calc(8px + env(safe-area-inset-bottom, 0px));
  background: linear-gradient(to bottom, rgba(255, 255, 255, 0), #fff 28%);
}
.rm-submit .rm-fine { flex-basis: 100%; margin: 0; text-align: center; }
.rm-leave {
  display: block; margin: 12px 0 0; padding: 8px 0; min-height: 40px;
  background: none; border: none; color: #B91C1C; font: inherit; font-size: 0.85rem; font-weight: 600;
  text-decoration: underline; cursor: pointer;
}
.rm-leave:disabled { opacity: 0.55; cursor: not-allowed; }

/* Buttons */
.rm-btn {
  padding: 10px 18px; min-height: 44px;
  border: 1.5px solid #5C4E4E; border-radius: 50px;
  background: #fff; color: #5C4E4E;
  font: inherit; font-size: 0.9rem; font-weight: 700;
  cursor: pointer;
  transition: background 0.15s, transform 0.1s;
}
.rm-btn:hover:not(:disabled) { background: #F2EDE9; }
.rm-btn:active:not(:disabled) { transform: scale(0.98); }
.rm-btn.primary { background: #5C4E4E; color: #fff; }
.rm-btn.primary:hover:not(:disabled) { background: #473B3B; }
.rm-btn.small { min-height: 38px; padding: 7px 16px; font-size: 0.85rem; }
.rm-btn.big { flex: 1 1 160px; }
.rm-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.rm-btn:focus-visible, .rm-back:focus-visible, .rm-leave:focus-visible { outline: 3px solid #D4912A; outline-offset: 2px; }

@media (min-width: 560px) {
  .rm-person { grid-template-columns: auto 1fr auto; }
  .rm-person-actions { grid-column: auto; }
  .rm-suggestion-foot .rm-btn { flex: 0 0 auto; }
}
@media (min-width: 560px) {
  .rm-options.n4 { grid-template-columns: repeat(4, 1fr); }
}
@media (max-width: 400px) {
  .rm-card { padding: 16px; }
  .rm-option-face { padding: 8px 4px; font-size: 0.85rem; }
}
@media (prefers-reduced-motion: reduce) {
  .rm-spinner { animation: none; }
  .rm-progress-bar span, .rm-option-face, .rm-btn { transition: none; }
}
</style>
