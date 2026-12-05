<template>
  <div class="step-content-section">
    <header class="step-header">
      <h2 class="step-title">Secure Liveness Scan</h2>
      <p class="step-subtitle">Verify you are a real person by completing a quick interactive scan.</p>
    </header>

    <!-- Dynamic Purple Instruction Card -->
    <div class="liveness-prompt-card">
      <div class="prompt-icon-badge">
        <svg v-if="livenessStage !== 'done'" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#9333ea" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <!-- Circular motion turn arrow -->
          <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 11-.57-8.38l6.67-1.19"/>
        </svg>
        <svg v-else width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#16a34a" stroke-width="3">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
      </div>
      <p class="prompt-instruction-text" :class="{ 'text-verified': livenessStage === 'done' }">
        <span v-if="livenessStage === 'turnRight'">Slowly turn head to the right</span>
        <span v-else-if="livenessStage === 'turnLeft'">Now turn head to the left</span>
        <span v-else-if="livenessStage === 'lookUp'">Now look up slightly</span>
        <span v-else-if="livenessStage === 'lookDown'">Now look down slightly</span>
        <span v-else-if="livenessStage === 'processing'">Processing scan...</span>
        <span v-else-if="livenessStage === 'done'">Liveness scan complete!</span>
        <span v-else-if="livenessStage === 'timeout'">Time is up. Sending for manual review…</span>
        <span v-else>Follow the interactive instructions</span>
      </p>
    </div>

    <p v-if="problem" class="liveness-problem" role="alert">{{ problem }} You can still send your request for manual review.</p>
    <p v-else class="liveness-help">
      Face the camera in good light with your whole face in the oval. Turn your head slowly and hold it for a moment.
      <span v-if="secondsLeft !== null"> Time left: {{ secondsLeft }} s.</span>
    </p>

    <!-- Video Stream Container with Center Oval Cutout -->
    <div class="camera-stream-wrapper" :class="{ 'flash-success': livenessFlash }">
      <video ref="videoElement" autoplay playsinline muted class="camera-stream-video"></video>
      <div class="camera-stream-overlay">
        <div class="oval-silhouette-guide"></div>
      </div>
      <div v-if="isCameraActive" class="liveness-status-pill">
        <span v-if="!isFaceInFrame && livenessStage !== 'processing' && livenessStage !== 'done'" class="text-warn">
          No face detected. Adjust your position.
        </span>
        <span v-else>
          {{ livenessMsg }}
        </span>
      </div>
    </div>

    <!-- Camera switcher if multiple cameras -->
    <div v-if="availableCameras.length > 1 && !isCameraActive" class="camera-switch-row">
      <label for="live-cam-sel" class="cam-label">Camera:</label>
      <select id="live-cam-sel" v-model="selectedCameraId" class="cam-select">
        <option v-for="cam in availableCameras" :key="cam.deviceId" :value="cam.deviceId">
          {{ cam.label || 'Camera ' + (availableCameras.indexOf(cam) + 1) }}
        </option>
      </select>
    </div>

    <!-- Main Action Button: Complete & Go to Account -->
    <button 
      type="button" 
      class="btn-primary-action" 
      :disabled="isCompleting || livenessStage === 'timeout'"
      @click="handleCompleteAndGoToAccount"
    >
      {{ isCompleting ? 'Sending…' : (livenessStage === 'done' ? 'Complete & Go to Account' : 'Skip and send for manual review') }}
    </button>
  </div>
</template>

<script setup>
/* global defineEmits */
import { ref, onMounted, onBeforeUnmount } from 'vue'
import * as faceapi from 'face-api.js'
import { turnDetected, LIVENESS_TIMEOUT_SECONDS } from '../../services/liveness'

const emit = defineEmits(['complete'])

// The small detector is much faster than SSD MobileNet, which matters on phones
const DETECTOR = new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.5 })
const FRAME_PAUSE_MS = 150

const videoElement = ref(null)
const isCameraActive = ref(false)
const livenessMsg = ref("Look straight at the camera.")
const livenessStage = ref('turnRight')
const isFaceInFrame = ref(true)
const livenessFlash = ref(false)
const isCompleting = ref(false)
const problem = ref('')
const secondsLeft = ref(null)

const availableCameras = ref([])
const selectedCameraId = ref('')

let mediaStream = null
let livenessLoopRunning = false
let missingFaceFrames = 0
let failedFrames = 0
let countdown = null
let isGone = false
const timers = []

const later = (fn, ms) => timers.push(setTimeout(fn, ms))

onMounted(async () => {
  await populateCameras()
  later(() => {
    if (!isCameraActive.value) {
      startCamera()
    }
  }, 400)
})

onBeforeUnmount(() => {
  isGone = true
  stopCamera()
  timers.forEach(clearTimeout)
})

async function populateCameras() {
  try {
    const devices = await navigator.mediaDevices.enumerateDevices()
    const videoInputs = devices.filter(d => d.kind === 'videoinput')
    availableCameras.value = videoInputs
    if (videoInputs.length > 0 && !selectedCameraId.value) {
      const userCam = videoInputs.find(c => c.label.toLowerCase().includes('front') || c.label.toLowerCase().includes('user'))
      selectedCameraId.value = userCam ? userCam.deviceId : videoInputs[0].deviceId
    }
  } catch (err) {
    console.warn("Camera enumeration:", err)
  }
}

function triggerLivenessFlash() {
  livenessFlash.value = true
  later(() => {
    livenessFlash.value = false
  }, 500)
}

async function startCamera() {
  try {
    await faceapi.nets.tinyFaceDetector.loadFromUri('/models')
  } catch (err) {
    console.warn("Face detector did not load:", err)
    problem.value = 'The face check could not load.'
    return
  }
  try {
    let constraints = { video: true }
    if (selectedCameraId.value) {
      constraints = { video: { deviceId: { exact: selectedCameraId.value } } }
    }
    mediaStream = await navigator.mediaDevices.getUserMedia(constraints)
    if (isGone) return stopCamera()
    await populateCameras()

    if (videoElement.value) {
      videoElement.value.srcObject = mediaStream
      videoElement.value.onloadedmetadata = () => {
        isCameraActive.value = true
        videoElement.value.play()
        livenessStage.value = 'turnRight'
        livenessMsg.value = "Slowly turn head to the right"
        startCountdown()
        startLivenessLoop()
      }
    }
  } catch (err) {
    console.warn("Camera start failed:", err)
    isCameraActive.value = false
    problem.value = 'The camera is not available.'
  }
}

function stopCamera() {
  stopLivenessLoop()
  stopCountdown()
  if (mediaStream) {
    mediaStream.getTracks().forEach(track => track.stop())
    mediaStream = null
  }
  isCameraActive.value = false
}

function startCountdown() {
  stopCountdown()
  secondsLeft.value = LIVENESS_TIMEOUT_SECONDS
  countdown = setInterval(() => {
    secondsLeft.value -= 1
    if (secondsLeft.value <= 0) timeOut()
  }, 1000)
}

function stopCountdown() {
  clearInterval(countdown)
  countdown = null
  secondsLeft.value = null
}

// Not finished in time: send it to a reviewer, marked as not passed
function timeOut() {
  stopCamera()
  livenessStage.value = 'timeout'
  later(() => finish(false), 2500)
}

function startLivenessLoop() {
  livenessLoopRunning = true
  const loop = async () => {
    if (!livenessLoopRunning) return
    await analyzeLiveness()
    later(loop, FRAME_PAUSE_MS)
  }
  loop()
}

function stopLivenessLoop() {
  livenessLoopRunning = false
}

function nextStage(stage, message) {
  triggerLivenessFlash()
  livenessStage.value = 'processing'
  later(() => {
    if (livenessStage.value !== 'processing') return
    livenessStage.value = stage
    livenessMsg.value = message
    if (stage === 'done') stopCountdown()
  }, 1500)
}

async function analyzeLiveness() {
  if (!videoElement.value || !isCameraActive.value) return

  try {
    const detection = await faceapi.detectSingleFace(videoElement.value, DETECTOR).withFaceLandmarks()
    // The camera may have been stopped while this frame was being read
    if (!livenessLoopRunning) return
    failedFrames = 0

    if (!detection) {
      missingFaceFrames++
      if (missingFaceFrames > 5) isFaceInFrame.value = false
      return
    }
    missingFaceFrames = 0
    isFaceInFrame.value = true

    if (turnDetected(livenessStage.value, detection.landmarks.positions)) {
      if (livenessStage.value === 'turnRight') nextStage('turnLeft', "Now turn head to the left")
      else nextStage('done', "Liveness scan complete!")
    }
  } catch (err) {
    console.warn('Face check frame failed:', err)
    if (++failedFrames === 5) problem.value = 'The face check is not working on this device.'
  }
}

function finish(livenessPassed) {
  if (isCompleting.value || isGone) return
  isCompleting.value = true
  stopCamera()
  emit('complete', { livenessPassed })
}

function handleCompleteAndGoToAccount() {
  finish(livenessStage.value === 'done')
}
</script>

<style scoped>
.step-content-section {
  width: 100%;
  animation: fadeIn 0.3s ease;
  font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

.step-header {
  text-align: center;
  margin-bottom: 24px;
}

.step-title {
  font-size: 1.85rem;
  font-weight: 700;
  color: #2A2421;
  margin-bottom: 8px;
  letter-spacing: -0.02em;
}

.step-subtitle {
  font-size: 0.92rem;
  color: #6B5D5D;
  line-height: 1.5;
  max-width: 440px;
  margin: 0 auto;
}

/* Dynamic Instruction Card */
.liveness-prompt-card {
  border: 1px solid rgba(216, 180, 254, 0.7);
  border-radius: 16px;
  background: #FAF5FF;
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  margin-bottom: 24px;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 4px 14px rgba(147, 51, 234, 0.08);
}

.prompt-icon-badge {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: #F3E8FF;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #9333EA;
  box-shadow: 0 2px 8px rgba(147, 51, 234, 0.15);
}

.prompt-instruction-text {
  font-size: 1rem;
  font-weight: 700;
  color: #581C87;
  text-align: center;
}

.text-verified {
  color: #15803D !important;
}

.liveness-help,
.liveness-problem {
  margin: 0 0 12px;
  font-size: 0.84rem;
  line-height: 1.5;
  text-align: center;
  color: #6B5D5D;
}

.liveness-problem {
  color: #991b1b;
}

/* Stream Wrapper */
.camera-stream-wrapper {
  position: relative;
  width: 100%;
  height: 260px;
  border-radius: 18px;
  background: #2A2421;
  overflow: hidden;
  margin-bottom: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.25);
}

.camera-stream-video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scaleX(-1);
}

.camera-stream-overlay {
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.oval-silhouette-guide {
  width: 140px;
  height: 190px;
  border: 2px dashed rgba(255, 255, 255, 0.75);
  border-radius: 50%;
}

.liveness-status-pill {
  position: absolute;
  bottom: 14px;
  left: 16px;
  right: 16px;
  padding: 8px 14px;
  background: rgba(42, 36, 33, 0.85);
  color: #ffffff;
  border-radius: 9999px;
  font-size: 0.82rem;
  font-weight: 600;
  text-align: center;
  backdrop-filter: blur(4px);
}

.text-warn {
  color: #DC2626 !important;
}

.camera-switch-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
}

.cam-label {
  font-size: 0.85rem;
  font-weight: 600;
  color: #5C4E4E;
}

.cam-select {
  flex: 1;
  padding: 6px 10px;
  border-radius: 6px;
  border: 1px solid #D1D5DB;
  font-size: 0.85rem;
  font-family: inherit;
  color: #2A2421;
}

/* Action Button */
.btn-primary-action {
  width: 100%;
  height: 48px;
  padding: 0 20px;
  background: #5C4E4E;
  color: #ffffff;
  border: none;
  border-radius: 12px;
  font-size: 0.98rem;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.2s ease;
  box-sizing: border-box;
  box-shadow: 0 4px 12px rgba(92, 78, 78, 0.15);
}

.btn-primary-action:hover:not(:disabled) {
  background: #473B3B;
  box-shadow: 0 6px 16px rgba(92, 78, 78, 0.25);
  transform: translateY(-1px);
}

.btn-primary-action:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.camera-stream-wrapper.flash-success::after {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  box-shadow: inset 0 0 0 6px #2E7D32, inset 0 0 40px 10px rgba(46, 125, 50, 0.6);
  pointer-events: none;
  animation: flashFade 0.5s ease-out;
}

@keyframes flashFade {
  from { opacity: 1; }
  to { opacity: 0; }
}
</style>
