<template>
  <div class="pano-picker">
    <ul class="pano-tips">
      <li>Use a full 360° photo: twice as wide as it is tall.</li>
      <li>Take it with a 360 camera, or a phone app with a 360 / Photo Sphere mode. A normal panorama will not work.</li>
      <li>Make sure no people, ID cards or papers are visible.</li>
    </ul>

    <div v-if="previewUrl" class="pano-preview">
      <Panorama360Viewer :image-url="previewUrl" />
    </div>

    <p v-if="error" class="pano-error" role="alert">{{ error }}</p>

    <div class="pano-actions">
      <label class="pano-btn" :class="{ busy }">
        <input type="file" accept="image/jpeg,image/png" class="pano-input" :disabled="busy" @change="onPick" />
        {{ busy ? 'Checking...' : modelValue ? 'Choose another photo' : 'Choose 360° photo' }}
      </label>
      <button v-if="modelValue" type="button" class="pano-remove" @click="emit('update:modelValue', null)">Remove</button>
    </div>
  </div>
</template>

<script setup>
/* global defineProps, defineEmits */
import { ref, watch, onBeforeUnmount } from 'vue'
import Panorama360Viewer from './Panorama360Viewer.vue'
import { preparePanorama } from '../services/panorama'

const props = defineProps({
  modelValue: { type: Object, default: null } // the prepared File, or null
})
const emit = defineEmits(['update:modelValue'])

const busy = ref(false)
const error = ref('')
const previewUrl = ref('')

function clearPreview () {
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
  previewUrl.value = ''
}

watch(() => props.modelValue, file => {
  clearPreview()
  if (file) previewUrl.value = URL.createObjectURL(file)
}, { immediate: true })

onBeforeUnmount(clearPreview)

async function onPick (event) {
  const file = event.target.files[0]
  event.target.value = '' // allow picking the same file again
  if (!file) return
  busy.value = true
  error.value = ''
  try {
    emit('update:modelValue', await preparePanorama(file))
  } catch (err) {
    error.value = err.message
  } finally {
    busy.value = false
  }
}
</script>

<style scoped>
.pano-picker { display: flex; flex-direction: column; gap: 10px; }
.pano-tips { margin: 0; padding-left: 18px; font-size: 0.82rem; line-height: 1.55; color: #5C4E4E; }
.pano-preview { height: 260px; min-height: 0; border-radius: 12px; overflow: hidden; }
.pano-preview :deep(.panorama-viewer) { min-height: 0; }
.pano-error { margin: 0; font-size: 0.82rem; font-weight: 600; color: #B91C1C; }
.pano-actions { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
.pano-btn {
  display: inline-block;
  border: 1.5px solid #5C4E4E;
  border-radius: 8px;
  padding: 9px 18px;
  font-weight: 600;
  font-size: 0.88rem;
  color: #5C4E4E;
  background: #fff;
  cursor: pointer;
}
.pano-btn.busy { opacity: 0.6; cursor: wait; }
.pano-btn:focus-within { outline: 3px solid #5C4E4E; outline-offset: 2px; }
/* visually hidden but still reachable by keyboard */
.pano-input { position: absolute; width: 1px; height: 1px; opacity: 0; }
.pano-remove { background: none; border: none; font: inherit; font-size: 0.85rem; color: #B91C1C; cursor: pointer; text-decoration: underline; }
</style>
