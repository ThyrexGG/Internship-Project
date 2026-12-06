<template>
  <div class="rm-page">
    <header class="rm-header">
      <button type="button" class="rm-back" aria-label="Go back" @click="$router.go(-1)">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M15 18l-6-6 6-6" /></svg>
      </button>
      <h1>Find a roommate</h1>
    </header>

    <main class="rm-main">
      <p v-if="state === 'loading'" class="rm-note" role="status">Loading…</p>

      <section v-else-if="state === 'signedOut'" class="rm-card">
        <h2>Sign in first</h2>
        <p>Roommate matching is for signed-in students.</p>
        <button type="button" class="rm-btn primary" @click="$router.push('/login')">Sign in</button>
      </section>

      <p v-else-if="state === 'error'" class="rm-note rm-error" role="alert">
        Something went wrong. Check your connection and try again.
        <button type="button" class="rm-btn" @click="load">Try again</button>
      </p>

      <template v-else>
        <p v-if="message" class="rm-note" role="status">{{ message }}</p>

        <!-- Step 1: take part (or not) -->
        <section class="rm-card">
          <h2>{{ mine ? 'Your habits' : 'Share your habits to find a roommate' }}</h2>
          <p class="rm-privacy">
            Other students who also joined see your <strong>first name and these five answers</strong>, nothing else.
            HomeSweet never uses or shows gender, relationship status or nationality for matching.
            You can leave at any time. <router-link to="/privacy">Privacy Policy</router-link>
          </p>
          <form class="rm-form" @submit.prevent="save">
            <label v-for="habit in habitList" :key="habit.key">
              <span>{{ habit.label }}</span>
              <select v-model="form[habit.key]" required>
                <option value="" disabled>Choose…</option>
                <option v-for="option in habit.options" :key="option.value" :value="option.value">{{ option.label }}</option>
              </select>
            </label>
            <div class="rm-actions">
              <button type="submit" class="rm-btn primary" :disabled="saving">{{ mine ? 'Save my habits' : 'Join roommate matching' }}</button>
              <button v-if="mine" type="button" class="rm-btn" :disabled="saving" @click="leave">Leave and delete my habits</button>
            </div>
          </form>
        </section>

        <!-- Answers waiting for me -->
        <section v-if="incoming.length" class="rm-card">
          <h2>Requests to you</h2>
          <ul class="rm-list">
            <li v-for="item in incoming" :key="item.id" class="rm-row">
              <div>
                <strong>{{ item.name }}</strong>
                <span class="rm-sub">wants to be your roommate</span>
              </div>
              <div class="rm-actions">
                <button type="button" class="rm-btn primary" :disabled="busyId === item.id" @click="respond(item, 'accepted')">Accept</button>
                <button type="button" class="rm-btn" :disabled="busyId === item.id" @click="respond(item, 'declined')">Decline</button>
              </div>
            </li>
          </ul>
        </section>

        <!-- Both agreed: now chat is open -->
        <section v-if="matched.length" class="rm-card">
          <h2>Your matches</h2>
          <ul class="rm-list">
            <li v-for="item in matched" :key="item.uid" class="rm-row">
              <strong>{{ item.name }}</strong>
              <button type="button" class="rm-btn primary" @click="openChat(item)">Open chat</button>
            </li>
          </ul>
        </section>

        <!-- Step 2: suggestions -->
        <section v-if="mine" class="rm-card">
          <h2>Students with similar habits</h2>
          <p v-if="!suggestions.length" class="rm-sub">Nobody else has joined yet. Check back later.</p>
          <ul class="rm-list">
            <li v-for="entry in suggestions" :key="entry.profile.uid" class="rm-row rm-suggestion">
              <div class="rm-who">
                <strong>{{ entry.profile.displayName }}</strong>
                <span class="rm-score" :aria-label="`${entry.score} percent match`">{{ entry.score }}% match</span>
                <span v-if="entry.same.length" class="rm-sub">Same: {{ entry.same.map(labelOf).join(', ') }}</span>
                <span v-if="entry.differ.length" class="rm-sub">Different: {{ entry.differ.map(labelOf).join(', ') }}</span>
              </div>
              <div class="rm-actions">
                <span v-if="entry.state === 'sent'" class="rm-sub">Request sent</span>
                <span v-else-if="entry.state === 'declined'" class="rm-sub">Declined</span>
                <button v-else type="button" class="rm-btn primary" :disabled="busyId === entry.profile.uid" @click="ask(entry.profile)">Ask to be roommates</button>
              </div>
            </li>
          </ul>
          <p class="rm-sub">You can chat with someone only after you both agree.</p>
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

const router = useRouter()

// 'loading' | 'ready' | 'signedOut' | 'error'
const state = ref('loading')
const message = ref('')
const saving = ref(false)
const busyId = ref('')
const mine = ref(null)
const others = ref([])
const requests = ref([])
const names = ref({})
const form = reactive({ sleep: '', cleanliness: '', smoking: '', noise: '', study: '' })

const LABELS = {
  sleep: 'Sleep time',
  cleanliness: 'Tidiness',
  smoking: 'Smoking',
  noise: 'Noise at home',
  study: 'Best time to study'
}
const OPTION_LABELS = {
  sleep: { early: 'Early (before 10 pm)', middle: 'Middle (10 pm to midnight)', late: 'Late (after midnight)' },
  cleanliness: { 1: '1 – Relaxed', 2: '2', 3: '3 – Average', 4: '4', 5: '5 – Very tidy' },
  smoking: { no: 'No smoking', outside: 'Only outside', yes: 'Smokes indoors' },
  noise: { quiet: 'Quiet', some: 'Some noise is fine', lively: 'Lively' },
  study: { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening', night: 'Night' }
}
const habitList = HABIT_KEYS.map(key => ({
  key,
  label: LABELS[key],
  options: HABITS[key].map(value => ({ value, label: OPTION_LABELS[key][value] }))
}))
const labelOf = key => LABELS[key]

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
    if (mine.value) for (const key of HABIT_KEYS) form[key] = mine.value[key]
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
  background: #FAF8F5;
  color: #2A2421;
  font-family: 'DM Sans', sans-serif;
}
.rm-header {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px max(16px, env(safe-area-inset-left, 0px));
  background: #5C4E4E;
  color: #fff;
}
.rm-header h1 { font-size: 1.3rem; margin: 0; }
.rm-back {
  width: 38px; height: 38px;
  border: none; border-radius: 50%;
  background: rgba(255, 255, 255, 0.18);
  color: #fff;
  cursor: pointer;
  display: flex; align-items: center; justify-content: center;
}
.rm-main {
  max-width: 720px;
  margin: 0 auto;
  padding: 20px max(16px, env(safe-area-inset-left, 0px)) 60px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.rm-card {
  background: #fff;
  border: 1px solid #EDE8E3;
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(42, 36, 33, 0.05);
}
.rm-card h2 { margin: 0 0 10px; font-size: 1.1rem; }
.rm-privacy { font-size: 0.85rem; color: #5C4E4E; line-height: 1.5; margin: 0 0 14px; }
.rm-note { padding: 12px 14px; border-radius: 12px; background: #F2EDE9; font-size: 0.9rem; margin: 0; }
.rm-error { background: #FEE2E2; color: #991B1B; display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
.rm-form { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; }
.rm-form label { display: flex; flex-direction: column; gap: 6px; font-size: 0.85rem; font-weight: 600; }
.rm-form select {
  height: 42px;
  padding: 0 12px;
  border: 1.5px solid #EDE8E3;
  border-radius: 10px;
  background: #FAF8F5;
  font: inherit;
  font-weight: 500;
}
.rm-actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; grid-column: 1 / -1; }
.rm-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
.rm-row {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;
  padding: 12px 14px; border: 1px solid #EDE8E3; border-radius: 12px;
}
.rm-who { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.rm-score { font-weight: 700; color: #047857; font-size: 0.9rem; }
.rm-sub { font-size: 0.8rem; color: #6B5D5D; }
.rm-btn {
  padding: 9px 16px;
  border: 1px solid #5C4E4E;
  border-radius: 50px;
  background: #fff;
  color: #5C4E4E;
  font: inherit; font-size: 0.85rem; font-weight: 700;
  cursor: pointer;
}
.rm-btn.primary { background: #5C4E4E; color: #fff; }
.rm-btn:disabled { opacity: 0.55; cursor: not-allowed; }
</style>
