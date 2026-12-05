<template>
  <div class="success-screen">
    <div class="success-card">
      <!-- Animated Checkmark Badge -->
      <div class="success-badge-wrapper">
        <div class="pulse-ring"></div>
        <div class="success-badge">
          <svg viewBox="0 0 100 100" class="badge-check-svg">
            <circle cx="50" cy="50" r="40" fill="#5C4E4E" />
            <path d="M35 50 L45 60 L65 40" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" class="check-draw"/>
          </svg>
        </div>
      </div>

      <h2 class="success-title">Dossier Submitted for Review</h2>
      <p class="success-subtitle">Your verification request has been sent to the HomeSweet Trust &amp; Safety team for review. See our Privacy Policy for how it is handled.</p>

      <!-- Verified Details Section -->
      <div class="verification-details-box">
        <div class="review-status-pill">
          <span class="pulse-dot"></span>
          <span>Status: Awaiting manual review</span>
        </div>

        <h3 class="details-title">Security &amp; Match Summary</h3>
        <div class="details-list">
          <div v-for="check in checks" :key="check.label" class="detail-item">
            <span class="icon">{{ check.ok ? '✓' : '•' }}</span>
            <span class="label">{{ check.label }}</span>
            <span class="value" :class="{ success: check.ok }">{{ check.ok ? check.done : 'For manual review' }}</span>
          </div>
        </div>

        <div class="security-seal">
          <svg class="shield-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
          <span>Only you and HomeSweet reviewers can see this request</span>
        </div>
      </div>

      <p class="trust-notice-text">
        <strong>Why we verify:</strong> To ensure safety, trust, and secure contracts for everyone on HomeSweet. You will receive an in-app notification once your verified badge is activated.
      </p>

      <div class="action-buttons">
        <button class="btn-primary" @click="router.push('/home')">
          Return to Home Listings
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
/* global defineProps */
import { computed } from 'vue'
import { useRouter } from 'vue-router'
const router = useRouter()

const props = defineProps({
  idRead: Boolean,
  faceMatched: Boolean,
  livenessPassed: Boolean
})

const checks = computed(() => [
  { label: 'ID number', ok: props.idRead, done: 'Received' },
  { label: 'Face Check', ok: props.faceMatched, done: 'Matched' },
  { label: 'Liveness Check', ok: props.livenessPassed, done: 'Passed' }
])
</script>

<style scoped>
.success-screen {
  width: 100%;
  animation: fadeIn 0.3s ease;
  font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

.success-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 10px 0;
}

.success-badge-wrapper {
  position: relative;
  width: 80px;
  height: 80px;
  margin-bottom: 20px;
}

.pulse-ring {
  position: absolute;
  inset: -6px;
  border-radius: 50%;
  border: 2px solid rgba(46, 125, 50, 0.4);
  animation: pulse 1.8s infinite ease-out;
}

@keyframes pulse {
  0% { transform: scale(0.95); opacity: 1; }
  100% { transform: scale(1.25); opacity: 0; }
}

.success-badge {
  width: 100%;
  height: 100%;
}

.badge-check-svg circle {
  fill: #2E7D32;
}

.success-title {
  font-size: 1.85rem;
  font-weight: 700;
  color: #2A2421;
  margin-bottom: 8px;
}

.success-subtitle {
  font-size: 0.95rem;
  color: #6B5D5D;
  margin-bottom: 28px;
  max-width: 380px;
  line-height: 1.5;
}

.verification-details-box {
  width: 100%;
  background: #ffffff;
  border: 1px solid #EDE8E3;
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: var(--shadow-elevation-1-specular, 0 1px 3px rgba(42, 36, 33, 0.04), inset 0 1px 0 rgba(255, 255, 255, 0.95));
}

.review-status-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: #FEF3C7;
  color: #B45309;
  font-size: 0.82rem;
  font-weight: 700;
  padding: 6px 16px;
  border-radius: 9999px;
  margin-bottom: 20px;
}

.pulse-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #B45309;
  animation: pulse 1.5s infinite;
}

.trust-notice-text {
  font-size: 0.84rem;
  color: #6B5D5D;
  line-height: 1.6;
  margin-bottom: 28px;
  max-width: 440px;
  text-align: left;
}

.details-title {
  font-size: 1rem;
  font-weight: 700;
  color: #2A2421;
  margin-bottom: 16px;
  letter-spacing: -0.01em;
}

.details-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.detail-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.9rem;
}

.detail-item .icon {
  color: #15803D;
  font-weight: 700;
  margin-right: 10px;
}

.detail-item .label {
  flex: 1;
  color: #2A2421;
  font-weight: 500;
}

.detail-item .value.success {
  color: #15803D;
  font-weight: 700;
}

.security-seal {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid #EDE8E3;
  font-size: 0.8rem;
  color: #6B5D5D;
}

.shield-icon {
  width: 15px;
  height: 15px;
  color: #5C4E4E;
}

.action-buttons {
  width: 100%;
}

.btn-primary {
  width: 100%;
  height: 48px;
  padding: 0 28px;
  background: #5C4E4E;
  color: #ffffff;
  border: none;
  border-radius: 12px;
  font-size: 0.98rem;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  box-shadow: var(--shadow-elevation-2, 0 4px 12px rgba(92, 78, 78, 0.2));
}

.btn-primary:hover {
  background: #473B3B;
  box-shadow: var(--shadow-elevation-3, 0 6px 18px rgba(92, 78, 78, 0.28));
  transform: translateY(-1px);
}
</style>
