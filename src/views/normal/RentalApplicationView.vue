<template>
  <ListingMissing v-if="!property" :status="listingStatus" @retry="reload" />
  <div v-else class="app-page">

    <!-- ── HERO (always visible) ── -->
    <header class="app-hero">
      <div class="app-top-bar">
        <button class="back-btn" @click="handleBack" aria-label="Go back">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M15 18l-6-6 6-6"/>
          </svg>
        </button>
        <LanguageSwitch class="app-lang" />
      </div>
      <div class="hero-img-wrap">
        <img :src="property.images[0]" alt="Property" class="hero-img" />
        <div class="hero-badge">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
          </svg>
          {{ $t('apply.header') }}
        </div>
      </div>
    </header>

    <!-- ── BODY ── -->
    <main class="app-body" v-if="currentStep < 4">

      <!-- Title Row -->
      <div class="title-row">
        <div class="title-left">
          <h1 class="form-title">{{ $t('apply.title') }}</h1>
          <p class="form-subtitle">{{ property.name }}</p>
        </div>
        <div class="title-right">
          <span class="price-val">${{ property.price }}</span>
          <span class="price-period">{{ $t('apply.perMonth') }}</span>
        </div>
      </div>

      <!-- Step Progress Bar -->
      <div class="stepper">
        <div
          v-for="(label, i) in stepLabels"
          :key="i"
          class="step-item"
          :class="{ active: currentStep === i + 1, done: currentStep > i + 1 }"
        >
          <div class="step-circle">
            <svg v-if="currentStep > i + 1" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="M20 6L9 17l-5-5"/>
            </svg>
            <span v-else>{{ i + 1 }}</span>
          </div>
          <span class="step-label">{{ label }}</span>
          <div v-if="i < stepLabels.length - 1" class="step-connector"></div>
        </div>
      </div>

      <!-- ══════════════════════════════════════
           STEP 1 — Application Form
      ══════════════════════════════════════ -->
      <template v-if="currentStep === 1">
        <!-- House Information -->
        <section class="section">
          <h2 class="section-heading">{{ $t('apply.houseInfo') }}</h2>
          <p class="sub-heading">{{ $t('apply.houseDetail') }}</p>
          <div class="icons-row">
            <div class="d-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/>
              </svg>
              <span>{{ property.pax || '2/4 pax' }}</span>
            </div>
            <div class="d-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>
              </svg>
              <span>{{ $t('apply.bed', { n: property.beds }) }}</span>
            </div>
            <div class="d-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/>
              </svg>
              <span>{{ $t('apply.bath', { n: property.baths }) }}</span>
            </div>
            <div class="d-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18"/>
              </svg>
              <span>1 int</span>
            </div>
            <div class="d-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="2"/>
              </svg>
              <span>{{ property.sqft }}m²</span>
            </div>
          </div>
        </section>

        <!-- Form Card -->
        <div class="card form-card">
          <!-- Lease Duration -->
          <div class="field-group">
            <label class="field-label">{{ $t('apply.prefLease') }}</label>
            <div class="pill-row">
              <button
                v-for="d in leaseDurations" :key="d"
                class="pill-btn"
                :class="{ active: form.leaseDuration === d }"
                @click="form.leaseDuration = d"
              >{{ $t('apply.monthN', { n: d }) }}</button>
            </div>
          </div>

          <div class="field-row">
            <div class="field-group">
              <label class="field-label">{{ $t('apply.totalOcc') }}</label>
              <input class="field-input" v-model="form.occupants" placeholder="e.g. 2 people" />
            </div>
            <div class="field-group">
              <label class="field-label">{{ $t('apply.pets') }}</label>
              <input class="field-input" v-model="form.pets" placeholder="e.g. 1 cats" />
            </div>
            <div class="field-group">
              <label class="field-label">{{ $t('apply.prevRental') }}</label>
              <input class="field-input" v-model="form.rentalExp" placeholder="First time renting" />
            </div>
          </div>

          <div class="field-row">
            <div class="field-group">
              <label class="field-label" for="move-in-date">{{ $t('apply.prefMoveIn') }}</label>
              <input id="move-in-date" class="field-input" type="date" v-model="form.moveInDate" />
              <p class="field-hint">{{ $t('apply.leaseNote') }}</p>
            </div>
            <div class="field-group">
              <label class="field-label">{{ $t('apply.msgToLandlord') }}</label>
              <textarea class="field-textarea" v-model="form.message"
                placeholder="Introduce yourself – tell the landlord a bit about you, your lifestyle and why this property is a good fit."
              ></textarea>
            </div>
            <div class="field-group">
              <label class="field-label">{{ $t('apply.income') }}</label>
              <input class="field-input" v-model="form.income" placeholder="e.g. 2500" />
              <p class="field-hint">{{ $t('apply.incomeNote') }}</p>
            </div>
          </div>
        </div>

        <div class="nav-row">
          <span></span>
          <button class="btn-next" @click="goToStep(2)">{{ $t('apply.nextUpload') }}</button>
        </div>
      </template>

      <!-- ══════════════════════════════════════
           STEP 2 — Upload Documents
      ══════════════════════════════════════ -->
      <template v-if="currentStep === 2">
        <p class="demo-notice" role="note">
          {{ $t('apply.protoA') }} <strong>{{ $t('apply.protoB') }}</strong>{{ $t('apply.protoC') }}
        </p>
        <div class="card doc-card">
          <p class="doc-title">{{ $t('apply.supportingDoc') }} <span class="doc-note">{{ $t('apply.optionalFaster') }}</span></p>
          <div class="doc-upload-row">
            <label class="upload-zone">
              <input type="file" accept=".jpg,.png,.pdf" @change="handleFile($event, 'id')" hidden />
              <div class="upload-inner">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#bbb" stroke-width="1.5">
                  <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/>
                </svg>
                <span v-if="!form.idFile" class="upload-label">{{ $t('apply.idPassport') }}<br/><span class="upload-hint">{{ $t('apply.jpgPngPdf') }}</span></span>
                <span v-else class="upload-label uploaded">✓ {{ form.idFile.name }}</span>
              </div>
            </label>
            <label class="upload-zone">
              <input type="file" accept=".jpg,.png,.pdf" @change="handleFile($event, 'income')" hidden />
              <div class="upload-inner">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#bbb" stroke-width="1.5">
                  <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/>
                </svg>
                <span v-if="!form.incomeFile" class="upload-label">{{ $t('apply.proofIncome') }}<br/><span class="upload-hint">{{ $t('apply.payslip') }}</span></span>
                <span v-else class="upload-label uploaded">✓ {{ form.incomeFile.name }}</span>
              </div>
            </label>
          </div>
        </div>

        <div class="card decl-card">
          <p class="decl-title">{{ $t('apply.declarations') }}</p>
          <label class="decl-item">
            <input type="checkbox" v-model="form.decl1" />
            <span>{{ $t('apply.decl1') }}</span>
          </label>
          <label class="decl-item">
            <input type="checkbox" v-model="form.decl2" />
            <span>{{ $t('apply.decl2A') }} <strong>{{ $t('apply.decl2B') }}</strong> {{ $t('apply.decl2C') }}</span>
          </label>
          <label class="decl-item">
            <input type="checkbox" v-model="form.decl3" />
            <span>{{ $t('apply.decl3a') }} <u>{{ $t('apply.terms') }}</u> {{ $t('apply.and') }} <u>{{ $t('apply.privacy') }}</u>.</span>
          </label>
        </div>

        <div class="nav-row">
          <button class="btn-back" @click="goToStep(1)">{{ $t('apply.back') }}</button>
          <button class="btn-next" :disabled="!canProceedStep2" @click="goToStep(3)">{{ $t('apply.nextReview') }}</button>
        </div>
      </template>

      <!-- ══════════════════════════════════════
           STEP 3 — Review Application
      ══════════════════════════════════════ -->
      <template v-if="currentStep === 3">
        <div class="review-header-card">
          <p class="review-section-title">{{ $t('apply.reviewTitle') }}</p>
          <p class="review-note">{{ $t('apply.reviewSub') }}</p>
        </div>

        <!-- Property Summary -->
        <div class="card review-card">
          <div class="review-group-title">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
            </svg>
            {{ $t('apply.property') }}
          </div>
          <div class="review-row">
            <span class="review-label">{{ $t('apply.property') }}</span>
            <span class="review-val">{{ property.name }}</span>
          </div>
          <div class="review-row">
            <span class="review-label">{{ $t('apply.locationLabel') }}</span>
            <span class="review-val">{{ property.location }}</span>
          </div>
          <div class="review-row">
            <span class="review-label">{{ $t('apply.monthlyRent') }}</span>
            <span class="review-val">${{ property.price }} {{ $t('common.perMonth') }}</span>
          </div>
        </div>

        <!-- Application Details -->
        <div class="card review-card">
          <div class="review-group-title">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/>
            </svg>
            {{ $t('apply.details') }}
          </div>
          <div class="review-row">
            <span class="review-label">{{ $t('apply.leaseDuration') }}</span>
            <span class="review-val">{{ $t('apply.months', { n: form.leaseDuration }) }}</span>
          </div>
          <div class="review-row">
            <span class="review-label">{{ $t('apply.totalOcc') }}</span>
            <span class="review-val">{{ form.occupants || '—' }}</span>
          </div>
          <div class="review-row">
            <span class="review-label">{{ $t('apply.pets') }}</span>
            <span class="review-val">{{ form.pets || '—' }}</span>
          </div>
          <div class="review-row">
            <span class="review-label">{{ $t('apply.rentalExp') }}</span>
            <span class="review-val">{{ form.rentalExp || '—' }}</span>
          </div>
          <div class="review-row">
            <span class="review-label">{{ $t('apply.moveIn') }}</span>
            <span class="review-val">{{ form.moveInDate || '—' }}</span>
          </div>
          <div class="review-row">
            <span class="review-label">{{ $t('apply.monthlyIncome') }}</span>
            <span class="review-val">{{ form.income ? '$' + form.income : '—' }}</span>
          </div>
          <div class="review-row tall">
            <span class="review-label">{{ $t('apply.message') }}</span>
            <span class="review-val message-val">{{ form.message || '—' }}</span>
          </div>
        </div>

        <!-- Documents -->
        <div class="card review-card">
          <div class="review-group-title">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>
            </svg>
            {{ $t('apply.uploaded') }}
          </div>
          <div class="review-row">
            <span class="review-label">{{ $t('apply.idPassport') }}</span>
            <span class="review-val" :class="{ 'uploaded-tag': form.idFile }">
              {{ form.idFile ? '✓ ' + form.idFile.name : $t('apply.notUploaded') }}
            </span>
          </div>
          <div class="review-row">
            <span class="review-label">{{ $t('apply.proofIncome') }}</span>
            <span class="review-val" :class="{ 'uploaded-tag': form.incomeFile }">
              {{ form.incomeFile ? '✓ ' + form.incomeFile.name : $t('apply.notUploaded') }}
            </span>
          </div>
        </div>

        <!-- Declarations -->
        <div class="card review-card">
          <div class="review-group-title">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 6L9 17l-5-5"/>
            </svg>
            {{ $t('apply.declarations') }}
          </div>
          <div class="review-row">
            <span class="review-label">{{ $t('apply.infoAccurate') }}</span>
            <span class="review-val" :class="{ 'decl-yes': form.decl1, 'decl-no': !form.decl1 }">{{ form.decl1 ? $t('apply.agreed') : $t('apply.notAgreed') }}</span>
          </div>
          <div class="review-row">
            <span class="review-label">{{ $t('apply.appOnly') }}</span>
            <span class="review-val" :class="{ 'decl-yes': form.decl2, 'decl-no': !form.decl2 }">{{ form.decl2 ? $t('apply.agreed') : $t('apply.notAgreed') }}</span>
          </div>
          <div class="review-row">
            <span class="review-label">{{ $t('apply.termsPrivacy') }}</span>
            <span class="review-val" :class="{ 'decl-yes': form.decl3, 'decl-no': !form.decl3 }">{{ form.decl3 ? $t('apply.agreed') : $t('apply.notAgreed') }}</span>
          </div>
        </div>

        <!-- Estimated Costs -->
        <div class="card cost-card">
          <p class="cost-title">{{ $t('apply.estimated') }}</p>
          <div class="cost-row">
            <span class="cost-label"><strong>{{ $t('apply.monthlyRentLower') }}</strong></span>
            <span class="cost-val"><strong>${{ property.price }}</strong></span>
          </div>
          <div class="cost-row sub">
            <span class="cost-label">{{ $t('apply.deposit') }}</span>
            <span class="cost-val">{{ costs.deposit === null ? $t('common.notProvided') : '$' + costs.deposit }}</span>
          </div>
          <div class="divider"></div>
          <div class="cost-row grand">
            <span class="cost-label">{{ $t('apply.knownCosts') }}</span>
            <span class="cost-val">${{ costs.total }}</span>
          </div>
          <p class="cost-note">{{ costNote }}</p>
        </div>

        <p v-if="submitError" class="submit-error" role="alert">{{ submitError }}</p>

        <div class="nav-row">
          <button class="btn-back" :disabled="isSubmitting" @click="goToStep(2)">{{ $t('apply.back') }}</button>
          <button class="btn-submit" :disabled="isSubmitting" @click="submitApplication">
            <span v-if="isSubmitting">{{ $t('apply.submitting') }}</span>
            <span v-else>{{ $t('apply.submit') }}</span>
          </button>
        </div>
      </template>

    </main>

    <!-- ══════════════════════════════════════
         STEP 4 — Confirmation (Full Page)
    ══════════════════════════════════════ -->
    <div class="confirm-page" v-if="currentStep === 4">
      <div class="confirm-box">
        <div class="success-icon">
          <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#22c55e" stroke-width="2.5">
            <path d="M20 6L9 17l-5-5"/>
          </svg>
        </div>
        <h2 class="confirm-title">{{ $t('apply.doneTitle') }}</h2>
        <p class="confirm-desc">
          {{ $t('apply.doneA') }} <strong>{{ property.name }}</strong> {{ $t('apply.doneC') }}
        </p>

        <!-- Summary Pill -->
        <div class="confirm-summary">
          <div class="confirm-summary-row" v-if="submittedApplicationId">
            <span class="cs-label">{{ $t('apply.doneRef') }}</span>
            <span class="cs-val" style="font-family: monospace; font-size: 0.78rem;">#{{ submittedApplicationId.slice(0, 10).toUpperCase() }}</span>
          </div>
          <div class="confirm-summary-row">
            <span class="cs-label">{{ $t('apply.property') }}</span>
            <span class="cs-val">{{ property.name }}</span>
          </div>
          <div class="confirm-summary-row">
            <span class="cs-label">Lease</span>
            <span class="cs-val">{{ $t('apply.months', { n: form.leaseDuration }) }}</span>
          </div>
          <div class="confirm-summary-row">
            <span class="cs-label">{{ $t('apply.knownCosts') }}</span>
            <span class="cs-val">${{ costs.total }}</span>
          </div>
        </div>

        <!-- Timeline -->
        <div class="timeline">
          <div class="timeline-item">
            <div class="tl-dot done"></div>
            <div class="tl-content">
              <span class="tl-label">{{ $t('apply.received') }}</span>
              <span class="tl-time">{{ $t('apply.justNow') }}</span>
            </div>
          </div>
          <div class="tl-line"></div>
          <div class="timeline-item">
            <div class="tl-dot pending"></div>
            <div class="tl-content">
              <span class="tl-label">{{ $t('apply.landlordReview') }}</span>
              <span class="tl-time">{{ $t('apply.hours2448') }}</span>
            </div>
          </div>
          <div class="tl-line"></div>
          <div class="timeline-item">
            <div class="tl-dot pending"></div>
            <div class="tl-content">
              <span class="tl-label">{{ $t('apply.adminApproval') }}</span>
              <span class="tl-time">{{ $t('apply.hours2472') }}</span>
            </div>
          </div>
        </div>

        <button class="got-it-btn" @click="$router.push('/home')">{{ $t('apply.backHome') }}</button>
        <button class="view-prop-btn" @click="$router.push(`/property/${propertyId}`)">{{ $t('apply.viewProperty') }}</button>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ListingMissing from '../../components/ListingMissing.vue'
import { useListing } from '../../composables/useListing'
import { notifyUser } from '../../services/notifications'
import { priceBreakdown } from '../../services/pricing'
import { useI18n } from 'vue-i18n'
import LanguageSwitch from '../../components/LanguageSwitch.vue'
import { accountName } from '../../services/session'
import { db, auth } from '../../firebase.js'
import { collection, addDoc } from 'firebase/firestore'

const route = useRoute()
const router = useRouter()

const propertyId = route.params.id
const { property, status: listingStatus, reload } = useListing(propertyId)

const currentStep = ref(1)
const isSubmitting = ref(false)
const submittedApplicationId = ref('')
const submitError = ref('')

const stepLabels = ['Application Form', 'Upload Documents', 'Review', 'Confirmation']
const leaseDurations = [6, 12, 18, 24]

const form = ref({
  leaseDuration: 12,
  occupants: '',
  pets: '',
  rentalExp: '',
  moveInDate: '',
  message: '',
  income: '',
  idFile: null,
  incomeFile: null,
  decl1: false,
  decl2: false,
  decl3: false,
})

const costs = computed(() => priceBreakdown(property.value))
const { t } = useI18n()
const costNote = computed(() => t('property.notIncluded', { items: costs.value.leftOut.map(k => t('property.' + k)).join(', ') }))

const canProceedStep2 = computed(() => form.value.decl1 && form.value.decl2 && form.value.decl3)

const handleFile = (event, type) => {
  const file = event.target.files[0]
  if (!file) return
  if (type === 'id') form.value.idFile = file
  else form.value.incomeFile = file
}

const goToStep = (step) => {
  currentStep.value = step
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const submitApplication = async () => {
  isSubmitting.value = true
  submitError.value = ''

  if (!auth.currentUser) {
    submitError.value = 'Please sign in to submit an application. Nothing has been sent.'
    isSubmitting.value = false
    return
  }

  try {
    const applicationRecord = {
      propertyId: property.value.id,
      propertyName: property.value.name,
      propertyLocation: property.value.location,
      propertyPrice: property.value.price,
      propertyImage: property.value.images[0] || '',
      applicantId: auth.currentUser.uid,
      landlordId: property.value.ownerId || property.value.userId || null,
      tenantId: auth.currentUser.uid,
      tenantName: (await accountName()) || 'Name not provided',
      tenantEmail: auth.currentUser.email || '',
      leaseDuration: form.value.leaseDuration,
      occupants: form.value.occupants,
      pets: form.value.pets,
      rentalExp: form.value.rentalExp,
      moveInDate: form.value.moveInDate,
      message: form.value.message,
      income: form.value.income,
      declarations: {
        decl1: form.value.decl1,
        decl2: form.value.decl2,
        decl3: form.value.decl3
      },
      deposit: costs.value.deposit,
      grandTotal: costs.value.total,
      status: 'pending',
      createdAt: new Date().toISOString()
    }

    // 1. Persist application to Firestore 'rental_applications' collection
    const docRef = await addDoc(collection(db, 'rental_applications'), applicationRecord)
    submittedApplicationId.value = docRef.id

    // 2. Tell the landlord (sample listings have no landlord account)
    try {
      await notifyUser(applicationRecord.landlordId, {
        type: 'booking',
        title: 'New Booking Request',
        desc: `${applicationRecord.tenantName} has requested to book ${property.value.name}.`,
        roomName: property.value.name,
        amount: `$${costs.value.total}`,
        applicationId: docRef.id,
        propertyId: property.value.id
      })
    } catch (notifErr) {
      console.warn('Landlord notification not sent:', notifErr)
    }

    currentStep.value = 4
    window.scrollTo({ top: 0, behavior: 'smooth' })
  } catch (error) {
    console.error('Error submitting application:', error)
    // Do NOT show a confirmation or a reference number: the application was not saved.
    submitError.value = 'We could not send your application, so nothing was submitted. Please check your connection and try again.'
  } finally {
    isSubmitting.value = false
  }
}

const handleBack = () => {
  if (currentStep.value === 1) {
    router.push(`/property/${propertyId}`)
  } else if (currentStep.value === 4) {
    router.push('/home')
  } else {
    goToStep(currentStep.value - 1)
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');

*, *::before, *::after { box-sizing: border-box; }
.cost-note { margin-top: 8px; font-size: 0.75rem; color: #6B5D5D; }

.app-page {
  font-family: 'DM Sans', sans-serif;
  background: #FAF8F5;
  min-height: 100vh;
  color: #111;
}

/* ── HERO ── */
.app-hero { background: #fff; position: relative; }
.app-top-bar {
  position: absolute;
  top: 16px; left: 20px;
  z-index: 20;
  display: flex;
  align-items: center;
  gap: 10px;
}
.back-btn {
  width: 36px; height: 36px;
  border-radius: 50%;
  background: rgba(255,255,255,0.92);
  border: 1px solid rgba(255, 255, 255, 0.7);
  display: flex; align-items: center; justify-content: center;
  cursor: pointer;
  box-shadow: var(--shadow-elevation-1-specular, 0 1px 3px rgba(42, 36, 33, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.95));
  transition: transform 0.18s cubic-bezier(0.16, 1, 0.3, 1), background 0.2s;
}
.back-btn:hover { background: #fff; transform: scale(1.06); }
.hero-img-wrap {
  position: relative;
  width: 100%; height: 200px;
  overflow: hidden;
}
.hero-img { width: 100%; height: 100%; object-fit: cover; }
.hero-badge {
  position: absolute;
  bottom: 12px; left: 16px;
  display: flex; align-items: center; gap: 6px;
  background: rgba(30,30,30,0.78);
  color: #fff;
  font-size: 0.78rem; font-weight: 600;
  padding: 5px 12px; border-radius: 20px;
  backdrop-filter: blur(4px);
}

/* ── BODY ── */
.app-body {
  max-width: 780px;
  margin: 0 auto;
  padding: 28px 20px 80px;
}

/* ── TITLE ROW ── */
.title-row {
  display: flex; justify-content: space-between; align-items: flex-start;
  margin-bottom: 24px; flex-wrap: wrap; gap: 8px;
}
.form-title { font-size: 1.5rem; font-weight: 700; margin: 0 0 4px; }
.form-subtitle { font-size: 0.95rem; font-weight: 500; color: #555; margin: 0; }
.title-right { display: flex; align-items: baseline; gap: 3px; padding-top: 2px; }
.price-val { font-size: 1.5rem; font-weight: 700; }
.price-period { font-size: 0.82rem; color: #666; font-weight: 500; }

/* ── STEPPER ── */
.stepper {
  display: flex;
  align-items: flex-start;
  justify-content: center;
  margin-bottom: 28px;
  gap: 0;
  overflow-x: auto;
  padding: 4px 0 8px;
}
.step-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  flex: 1;
  min-width: 60px;
}
.step-circle {
  width: 30px; height: 30px;
  border-radius: 50%;
  border: 1.5px solid rgba(220, 214, 205, 0.85);
  background: #fff;
  display: flex; align-items: center; justify-content: center;
  font-size: 0.78rem; font-weight: 700; color: #6B5D5D;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 1px 3px rgba(42, 36, 33, 0.04);
  transition: all 0.25s;
  position: relative;
  z-index: 2;
}
.step-item.active .step-circle {
  border-color: #4a3e3e; background: #5C4E4E; color: #fff;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25), 0 3px 10px rgba(92, 78, 78, 0.3);
}
.step-item.done .step-circle {
  border-color: #22c55e; background: #22c55e; color: #fff;
}
.step-label {
  font-size: 0.68rem; font-weight: 600;
  color: #6B5D5D; margin-top: 6px;
  text-align: center; line-height: 1.3;
  white-space: nowrap;
}
.step-item.active .step-label { color: #111; }
.step-item.done .step-label { color: #22c55e; }
.step-connector {
  position: absolute;
  top: 15px;
  left: calc(50% + 15px);
  width: calc(100% - 30px);
  height: 2px;
  background: #e0e0e0;
  z-index: 1;
}
.step-item.done .step-connector { background: #22c55e; }

/* ── HOUSE INFO ── */
.section { margin-bottom: 24px; }
.section-heading { font-size: 1.25rem; font-weight: 700; color: #1e1b18; margin: 0 0 6px; letter-spacing: -0.3px; }
.sub-heading { font-size: 0.9rem; font-weight: 600; color: #56626e; margin: 0 0 14px; }
.icons-row { 
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: 12px; 
}
.d-icon {
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px;
  padding: 14px 10px;
  border: 1px solid rgba(220, 214, 205, 0.75); border-radius: 12px;
  font-size: 0.84rem; font-weight: 600; color: #2b2723; background: #ffffff;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 1px 3px rgba(42, 36, 33, 0.04);
  transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
}
.d-icon:hover {
  border-color: #cfc7bc;
  background: #ffffff;
  transform: translateY(-2px);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 6px 14px rgba(42, 36, 33, 0.08);
}

/* ── CARDS ── */
.card {
  background: #ffffff;
  border-radius: 18px;
  border: 1px solid rgba(220, 214, 205, 0.75);
  padding: 28px 32px;
  margin-bottom: 24px;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 1px 3px rgba(42, 36, 33, 0.04), 0 6px 18px rgba(42, 36, 33, 0.04);
}

/* ── FORM FIELDS ── */
.field-group { display: flex; flex-direction: column; gap: 8px; flex: 1; min-width: 180px; }
.field-row { display: flex; gap: 16px; flex-wrap: wrap; margin-top: 18px; }
.field-label { font-size: 0.86rem; font-weight: 600; color: #2b2723; }
.field-input {
  border: 1.5px solid #dcd8d3; border-radius: 10px;
  height: 44px;
  padding: 0 14px; font-size: 0.9rem;
  font-family: inherit; color: #1e1b18; outline: none;
  transition: border-color 0.2s, box-shadow 0.2s; background: #ffffff;
}
.field-input:focus { 
  border-color: #5C4E4E;
  box-shadow: 0 0 0 3px rgba(92, 78, 78, 0.12);
}
.field-textarea {
  border: 1.5px solid #dcd8d3; border-radius: 10px;
  padding: 12px 14px; font-size: 0.9rem;
  font-family: inherit; color: #1e1b18; outline: none;
  resize: none; height: 100px;
  transition: border-color 0.2s, box-shadow 0.2s; background: #ffffff;
}
.field-textarea:focus { 
  border-color: #5C4E4E;
  box-shadow: 0 0 0 3px rgba(92, 78, 78, 0.12);
}
.field-hint { font-size: 0.76rem; color: #78716c; line-height: 1.4; margin: 0; }

/* Pills */
.pill-row { display: flex; gap: 10px; flex-wrap: wrap; }
.pill-btn {
  padding: 8px 18px; border-radius: 30px;
  border: 1px solid rgba(220, 214, 205, 0.85); background: #ffffff;
  font-size: 0.85rem; font-weight: 600; color: #475569;
  cursor: pointer; font-family: inherit;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 1px 3px rgba(42, 36, 33, 0.04);
  transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
}
.pill-btn:hover {
  border-color: #cfc7bc;
  color: #1e1b18;
  transform: translateY(-1px);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 3px 8px rgba(42, 36, 33, 0.08);
}
.pill-btn.active { 
  background: #5C4E4E; 
  color: #ffffff; 
  border-color: #4a3e3e;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.2), 0 4px 12px rgba(92, 78, 78, 0.28);
}

/* ── DOCUMENTS ── */
.doc-title { font-size: 0.9rem; font-weight: 600; margin: 0 0 14px; }
.doc-note { font-weight: 400; color: #888; font-size: 0.8rem; }
.doc-upload-row { display: flex; gap: 16px; flex-wrap: wrap; }
.upload-zone {
  flex: 1; min-width: 140px; max-width: 220px;
  border: 1.5px dashed rgba(220, 214, 205, 0.9);
  border-radius: 12px; cursor: pointer;
  background: #fdfcfb;
  box-shadow: inset 0 2px 4px rgba(42, 36, 33, 0.02);
  transition: all 0.2s ease; display: block;
}
.upload-zone:hover {
  border-color: #5C4E4E;
  background: #ffffff;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 4px 12px rgba(42, 36, 33, 0.05);
}
.upload-inner {
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  gap: 8px; padding: 24px 12px; text-align: center;
}
.upload-label { font-size: 0.75rem; font-weight: 600; color: #555; line-height: 1.4; }
.upload-label.uploaded { color: #22c55e; }
.upload-hint { font-size: 0.68rem; font-weight: 400; color: #aaa; }

/* ── DECLARATIONS ── */
.decl-title { font-size: 0.9rem; font-weight: 700; margin: 0 0 14px; }
.decl-item {
  display: flex; align-items: flex-start; gap: 10px;
  font-size: 0.82rem; color: #333; line-height: 1.45;
  margin-bottom: 10px; cursor: pointer;
}
.decl-item:last-child { margin-bottom: 0; }
.decl-item input[type="checkbox"] {
  margin-top: 2px; width: 14px; height: 14px;
  flex-shrink: 0; accent-color: #111; cursor: pointer;
}

/* ── REVIEW PAGE ── */
.review-header-card {
  background: #f0f9ff;
  border: 1px solid #bae6fd;
  border-radius: 12px;
  padding: 16px 20px;
  margin-bottom: 16px;
}
.review-section-title {
  font-size: 0.95rem; font-weight: 700;
  color: #0369a1; margin: 0 0 4px;
}
.review-note { font-size: 0.8rem; color: #0284c7; margin: 0; }

.review-card { padding: 18px 20px; }
.review-group-title {
  display: flex; align-items: center; gap: 8px;
  font-size: 0.82rem; font-weight: 700;
  color: #555; text-transform: uppercase;
  letter-spacing: 0.04em;
  margin-bottom: 14px; padding-bottom: 10px;
  border-bottom: 1px solid #f0f0f0;
}
.review-row {
  display: flex; justify-content: space-between;
  align-items: flex-start;
  padding: 7px 0;
  border-bottom: 1px solid #f7f7f7;
  gap: 16px;
}
.review-row:last-child { border-bottom: none; }
.review-row.tall { align-items: flex-start; }
.review-label { font-size: 0.82rem; color: #888; font-weight: 500; flex-shrink: 0; min-width: 130px; }
.review-val { font-size: 0.85rem; font-weight: 600; color: #111; text-align: right; }
.message-val { text-align: left; line-height: 1.5; color: #333; font-weight: 400; }
.uploaded-tag { color: #22c55e; }
.decl-yes { color: #22c55e; }
.decl-no { color: #B91C1C; }

/* ── COSTS ── */
.cost-title { font-size: 0.95rem; font-weight: 700; margin: 0 0 12px; }
.cost-row { display: flex; justify-content: space-between; align-items: center; padding: 4px 0; }
.cost-row.sub { color: #666; font-size: 0.85rem; }
.cost-row.grand { font-size: 1rem; font-weight: 700; }
.cost-val { font-weight: 600; }
.divider { border: none; border-top: 1px solid #ebebeb; margin: 10px 0; }

/* ── NAV BUTTONS ── */
.nav-row {
  display: flex; justify-content: space-between;
  align-items: center; margin-top: 8px; gap: 12px;
}
.btn-back {
  padding: 12px 20px;
  background: #fff; color: #444;
  border: 1px solid #ddd; border-radius: 10px;
  font-size: 0.9rem; font-weight: 600;
  font-family: inherit; cursor: pointer;
  transition: all 0.2s;
}
.btn-back:hover { border-color: #111; color: #111; }
.btn-next {
  flex: 1; max-width: 320px;
  padding: 13px 20px;
  background: #111; color: #fff;
  border: none; border-radius: 10px;
  font-size: 0.92rem; font-weight: 700;
  font-family: inherit; cursor: pointer;
  transition: background 0.2s, opacity 0.2s;
}
.btn-next:hover:not(:disabled) { background: #000; }
.btn-next:disabled { opacity: 0.4; cursor: not-allowed; }
.btn-submit {
  flex: 1; max-width: 320px;
  padding: 13px 20px;
  background: #111; color: #fff;
  border: none; border-radius: 10px;
  font-size: 0.95rem; font-weight: 700;
  font-family: inherit; cursor: pointer;
  transition: background 0.2s;
}
.btn-submit:hover { background: #000; }
.demo-notice {
  margin: 0 0 16px;
  padding: 12px 14px;
  border-radius: 10px;
  background: #FEF3C7;
  color: #78350F;
  font-size: 0.875rem;
  line-height: 1.5;
}
.submit-error {
  margin: 16px 0 0;
  padding: 12px 14px;
  border-radius: 10px;
  background: #FEE2E2;
  color: #991B1B;
  font-size: 0.9rem;
  line-height: 1.5;
}

/* ── CONFIRMATION PAGE ── */
.confirm-page {
  display: flex; align-items: flex-start;
  justify-content: center;
  padding: 40px 20px 80px;
  min-height: calc(100vh - 200px);
}
.confirm-box {
  background: #fff;
  border-radius: 20px;
  border: 1px solid #e8e8e8;
  padding: 40px 32px 32px;
  max-width: 460px;
  width: 100%;
  text-align: center;
}
.success-icon {
  width: 76px; height: 76px;
  border-radius: 50%;
  background: #f0fdf4;
  border: 2px solid #bbf7d0;
  display: flex; align-items: center; justify-content: center;
  margin: 0 auto 20px;
}
.confirm-title { font-size: 1.5rem; font-weight: 700; margin: 0 0 12px; }
.confirm-desc {
  font-size: 0.88rem; color: #555;
  line-height: 1.6; margin: 0 0 20px;
}

/* Summary pill in confirmation */
.confirm-summary {
  background: #f7f7f7;
  border-radius: 12px;
  padding: 14px 18px;
  margin-bottom: 24px;
  text-align: left;
}
.confirm-summary-row {
  display: flex; justify-content: space-between;
  padding: 5px 0;
  font-size: 0.84rem;
}
.cs-label { color: #888; font-weight: 500; }
.cs-val { font-weight: 700; color: #111; }

/* Timeline */
.timeline {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  margin-bottom: 28px;
  text-align: left;
}
.timeline-item {
  display: flex; align-items: center; gap: 12px;
}
.tl-dot {
  width: 12px; height: 12px;
  border-radius: 50%; flex-shrink: 0;
}
.tl-dot.done { background: #22c55e; }
.tl-dot.pending { background: #e0e0e0; border: 2px solid #ccc; }
.tl-line {
  width: 2px; height: 22px;
  background: #e0e0e0;
  margin-left: 5px;
}
.tl-content {
  display: flex; justify-content: space-between;
  width: 100%; align-items: center; gap: 12px;
}
.tl-label { font-size: 0.85rem; font-weight: 600; color: #222; }
.tl-time { font-size: 0.8rem; color: #888; }

.got-it-btn {
  width: 100%; padding: 14px;
  background: #111; color: #fff;
  border: none; border-radius: 10px;
  font-size: 0.95rem; font-weight: 700;
  font-family: inherit; cursor: pointer;
  transition: background 0.2s; margin-bottom: 10px;
}
.got-it-btn:hover { background: #000; }
.view-prop-btn {
  width: 100%; padding: 13px;
  background: #fff; color: #111;
  border: 1px solid #ddd; border-radius: 10px;
  font-size: 0.9rem; font-weight: 600;
  font-family: inherit; cursor: pointer;
  transition: all 0.2s;
}
.view-prop-btn:hover { border-color: #111; }

/* ── RESPONSIVE ── */

/* Tablet (≤ 768px) */
@media (max-width: 768px) {
  .app-body { padding: 22px 16px 80px; }
  .hero-img-wrap { height: 180px; }
  .title-row { flex-direction: column; gap: 4px; margin-bottom: 18px; }
  .form-title { font-size: 1.3rem; }
  .price-val { font-size: 1.3rem; }
  .card { padding: 16px; }

  .stepper { gap: 0; }
  .step-label { font-size: 0.62rem; }

  .field-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
  }
  .field-row .field-group:nth-child(2) { grid-column: 1 / -1; }

  .review-label { min-width: 110px; }

  .confirm-box { padding: 30px 22px 24px; }
}

/* Mobile (≤ 480px) */
@media (max-width: 480px) {
  .app-body { padding: 16px 12px 90px; }
  .hero-img-wrap { height: 155px; }

  .stepper { gap: 0; padding: 2px 0 6px; }
  .step-circle { width: 26px; height: 26px; font-size: 0.72rem; }
  .step-label { font-size: 0.58rem; }
  .step-connector { top: 13px; }

  .form-title { font-size: 1.1rem; }
  .form-subtitle { font-size: 0.8rem; }
  .price-val { font-size: 1.15rem; }

  .icons-row { gap: 6px; }
  .d-icon { width: 50px; height: 50px; font-size: 0.55rem; }

  .card { padding: 14px; border-radius: 10px; margin-bottom: 12px; }

  .field-row { display: flex; flex-direction: column; gap: 12px; }
  .field-row .field-group:nth-child(2) { grid-column: unset; }
  .field-group { min-width: 100%; }

  .pill-btn { padding: 5px 11px; font-size: 0.77rem; }

  .doc-upload-row { flex-direction: column; gap: 10px; }
  .upload-zone { max-width: 100%; width: 100%; }
  .upload-inner { flex-direction: row; justify-content: flex-start; padding: 14px 16px; gap: 14px; text-align: left; }

  .review-row { flex-direction: column; gap: 4px; }
  .review-label { min-width: unset; }
  .review-val { text-align: left; }

  .nav-row { flex-direction: column-reverse; gap: 10px; }
  .btn-next, .btn-submit { max-width: 100%; width: 100%; }
  .btn-back { width: 100%; text-align: center; }

  .confirm-page { padding: 20px 14px 80px; align-items: flex-start; }
  .confirm-box { padding: 28px 18px 22px; }
  .confirm-title { font-size: 1.2rem; }
  .confirm-desc { font-size: 0.82rem; }
}

/* Very small phones (≤ 360px) */
@media (max-width: 360px) {
  .app-body { padding: 14px 10px 90px; }
  .step-label { display: none; }
  .step-circle { width: 24px; height: 24px; font-size: 0.68rem; }
  .pill-btn { padding: 4px 9px; font-size: 0.74rem; }
  .d-icon { width: 44px; height: 44px; font-size: 0.5rem; }
}
</style>
