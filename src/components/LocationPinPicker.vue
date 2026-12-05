<template>
  <div class="pin-picker">
    <div class="pin-actions">
      <button type="button" class="pin-btn" :disabled="isSearching || !address.trim()" @click="findAddress">
        {{ isSearching ? 'Searching…' : 'Find this address on the map' }}
      </button>
      <button v-if="modelValue" type="button" class="pin-btn" @click="$emit('update:modelValue', null)">Remove pin</button>
    </div>
    <div ref="mapEl" class="pin-map" aria-label="Map: click to place the listing pin"></div>
    <p class="pin-hint" role="status" aria-live="polite">
      <span v-if="message" class="pin-message">{{ message }}</span>
      <template v-if="modelValue">Pin: {{ modelValue.lat }}, {{ modelValue.lng }}. Drag it or click the map to adjust.</template>
      <template v-else>Click the map to place a pin on the property.</template>
    </p>
  </div>
</template>

<script setup>
/* global defineProps, defineEmits */
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { forwardGeocodeAddress } from '../services/locationService'
import { toCoordinates } from '../services/coordinates'

const props = defineProps({
  modelValue: { type: Object, default: null },
  address: { type: String, default: '' }
})
const emit = defineEmits(['update:modelValue'])

// Where the map opens. This is only the view: no position is saved until a pin is placed.
const PHNOM_PENH = [11.5621, 104.916]

const mapEl = ref(null)
const isSearching = ref(false)
const message = ref('')
let map = null
let marker = null

const pinIcon = L.divIcon({ className: 'hs-map-pin', iconSize: [22, 22], iconAnchor: [11, 11] })

function place(latlng) {
  const point = toCoordinates(latlng.lat, latlng.lng)
  if (!point) return
  message.value = ''
  emit('update:modelValue', point)
}

function showPin(point) {
  if (!map) return
  if (!point) {
    if (marker) marker.remove()
    marker = null
    return
  }
  if (!marker) {
    marker = L.marker([point.lat, point.lng], { draggable: true, icon: pinIcon }).addTo(map)
    marker.on('dragend', () => place(marker.getLatLng()))
  } else {
    marker.setLatLng([point.lat, point.lng])
  }
  if (!map.getBounds().contains([point.lat, point.lng]) || map.getZoom() < 15) {
    map.setView([point.lat, point.lng], 16)
  }
}

async function findAddress() {
  isSearching.value = true
  message.value = ''
  try {
    const found = await forwardGeocodeAddress(props.address)
    if (found) {
      emit('update:modelValue', { lat: found.lat, lng: found.lng })
      message.value = `Found “${found.label}”. Check that the pin is on the property.`
    } else {
      message.value = 'Address not found. Place the pin yourself.'
    }
  } catch (err) {
    console.warn('Address search failed:', err)
    message.value = 'Address search is not available. Place the pin yourself.'
  } finally {
    isSearching.value = false
  }
}

watch(() => props.modelValue, showPin)

onMounted(() => {
  map = L.map(mapEl.value).setView(PHNOM_PENH, 12)
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map)
  map.on('click', e => place(e.latlng))
  showPin(props.modelValue)
  setTimeout(() => map && map.invalidateSize(), 200)
})

onBeforeUnmount(() => {
  if (map) map.remove()
  map = null
  marker = null
})
</script>

<style scoped>
.pin-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 10px 0 8px;
}

.pin-btn {
  padding: 6px 14px;
  border: 1px solid #ede8e3;
  border-radius: 50px;
  background: #fff;
  color: #5C4E4E;
  font: inherit;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
}

.pin-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pin-map {
  height: 260px;
  width: 100%;
  border: 1px solid #ede8e3;
  border-radius: 10px;
  /* Keep Leaflet's layers below the page header and dialogs */
  position: relative;
  z-index: 0;
}

.pin-hint {
  margin: 6px 0 0;
  font-size: 0.78rem;
  color: #6B5D5D;
}

.pin-message {
  display: block;
}

.pin-map :deep(.hs-map-pin) {
  border: 3px solid #fff;
  border-radius: 50%;
  background: #E11D48;
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.4);
}
</style>
