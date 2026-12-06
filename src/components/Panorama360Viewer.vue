<template>
  <div class="panorama-viewer" :data-state="state">
    <div ref="viewerEl" class="panorama-host"></div>

    <!-- Shown until the photo is drawn -->
    <div v-if="state === 'loading'" class="pano-status" role="status">
      <span class="pano-spinner" aria-hidden="true"></span>
      <span>Loading the 360° photo…</span>
      <small v-if="!showFull">Lighter version for your connection</small>
    </div>

    <div v-else-if="state === 'error'" class="pano-status" role="alert">
      <span>The 360° photo could not be loaded.</span>
      <button type="button" class="pano-btn" @click="initViewer">Try again</button>
    </div>

    <!-- On a slow connection the lighter copy is shown first -->
    <button v-if="state === 'loaded' && !showFull" type="button" class="pano-btn pano-sharper" @click="loadFull">
      Load sharper photo
    </button>
  </div>
</template>

<script setup>
/* global defineProps */
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import 'pannellum/build/pannellum.css'
import 'pannellum/build/pannellum.js'
import { isSlowConnection } from '../services/panorama'

const props = defineProps({
  imageUrl: { type: String, required: true },
  // A lighter copy. Shown while the full photo loads, and instead of it on a slow connection.
  previewUrl: { type: String, default: '' }
})

const viewerEl = ref(null)
const state = ref('loading') // 'loading' | 'loaded' | 'error'
const showFull = ref(true)
let viewerInstance = null

function destroyViewer() {
  if (viewerInstance) {
    viewerInstance.destroy()
    viewerInstance = null
  }
}

function initViewer() {
  destroyViewer()
  if (!viewerEl.value || !window.pannellum || !props.imageUrl) return
  state.value = 'loading'
  showFull.value = !(props.previewUrl && isSlowConnection(navigator.connection))
  const photo = showFull.value ? props.imageUrl : props.previewUrl

  viewerInstance = window.pannellum.viewer(viewerEl.value, {
    type: 'equirectangular',
    panorama: photo,
    ...(showFull.value && props.previewUrl ? { preview: props.previewUrl } : {}),
    autoLoad: true,
    autoRotate: -2,
    compass: false,
    showZoomCtrl: true,
    mouseZoom: true,
    draggable: true,
    hfov: 100,
    // our own message is shown instead
    loadingText: ''
  })
  viewerInstance.on('load', () => { state.value = 'loaded' })
  viewerInstance.on('error', () => { state.value = 'error' })
}

function loadFull() {
  destroyViewer()
  showFull.value = true
  state.value = 'loading'
  viewerInstance = window.pannellum.viewer(viewerEl.value, {
    type: 'equirectangular',
    panorama: props.imageUrl,
    preview: props.previewUrl || undefined,
    autoLoad: true,
    autoRotate: -2,
    compass: false,
    showZoomCtrl: true,
    mouseZoom: true,
    draggable: true,
    hfov: 100,
    loadingText: ''
  })
  viewerInstance.on('load', () => { state.value = 'loaded' })
  viewerInstance.on('error', () => { state.value = 'error' })
}

watch(() => props.imageUrl, initViewer)
onMounted(initViewer)
onBeforeUnmount(destroyViewer)
</script>

<style scoped>
.panorama-viewer {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 320px;
  background: #1A1512;
}

.panorama-host {
  width: 100%;
  height: 100%;
  min-height: 320px;
}

.pano-status {
  position: absolute;
  inset: 0;
  z-index: 5;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 16px;
  text-align: center;
  color: #fff;
  font-size: 0.95rem;
  background: rgba(26, 21, 18, 0.55);
  pointer-events: none;
}

.pano-status small { opacity: 0.8; }

.pano-spinner {
  width: 28px;
  height: 28px;
  border: 3px solid rgba(255, 255, 255, 0.35);
  border-top-color: #fff;
  border-radius: 50%;
  animation: pano-spin 0.9s linear infinite;
}

@keyframes pano-spin { to { transform: rotate(360deg); } }

.pano-btn {
  pointer-events: auto;
  padding: 10px 18px;
  border: none;
  border-radius: 50px;
  background: #fff;
  color: #2A2421;
  font: inherit;
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
}

.pano-sharper {
  position: absolute;
  left: 50%;
  bottom: 24px;
  z-index: 6;
  transform: translateX(-50%);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
}
</style>
