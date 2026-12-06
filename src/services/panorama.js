// Rules and image preparation for 360° room photos. No Firebase here, so the rules can be tested.

export const PANORAMA_MIN_WIDTH = 2000
export const PANORAMA_MAX_WIDTH = 4096 // larger textures fail on many phones
export const PANORAMA_MAX_INPUT_MB = 40

// A full 360° photo ("equirectangular") is twice as wide as it is tall.
export function checkPanoramaShape (width, height) {
  if (!width || !height) return 'We could not read this image.'
  const ratio = width / height
  if (ratio < 1.9 || ratio > 2.1) {
    return `This is not a full 360° photo. It must be twice as wide as it is tall (yours is ${width} x ${height}).`
  }
  if (width < PANORAMA_MIN_WIDTH) {
    return `This photo is too small. It must be at least ${PANORAMA_MIN_WIDTH} pixels wide (yours is ${width}).`
  }
  return ''
}

export const PANORAMA_SMALL_WIDTH = 2048 // the lighter copy used on slow connections

export function smallPanoramaSize (width, height) {
  if (width <= PANORAMA_SMALL_WIDTH) return { width, height }
  return { width: PANORAMA_SMALL_WIDTH, height: Math.round(height * PANORAMA_SMALL_WIDTH / width) }
}

// Slow = the browser says so ("data saver", or a 3G or slower connection). Not every browser reports this.
export function isSlowConnection (connection) {
  if (!connection) return false
  const slowLink = connection.downlink > 0 && connection.downlink < 2.5 // estimated Mbps
  return !!connection.saveData || slowLink || ['slow-2g', '2g', '3g'].includes(connection.effectiveType)
}

export function panoramaTargetSize (width, height) {
  if (width <= PANORAMA_MAX_WIDTH) return { width, height }
  return { width: PANORAMA_MAX_WIDTH, height: Math.round(height * PANORAMA_MAX_WIDTH / width) }
}

// A lighter copy (2048 px wide) of an already prepared panorama: about a quarter of the data.
export function makeSmallPanorama (file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('We could not read this image.'))
    }
    img.onload = () => {
      URL.revokeObjectURL(url)
      const size = smallPanoramaSize(img.width, img.height)
      const canvas = document.createElement('canvas')
      canvas.width = size.width
      canvas.height = size.height
      canvas.getContext('2d').drawImage(img, 0, 0, size.width, size.height)
      canvas.toBlob(blob => {
        if (!blob) return reject(new Error('We could not process this image.'))
        resolve(new File([blob], '360-small.jpg', { type: 'image/jpeg' }))
      }, 'image/jpeg', 0.8)
    }
    img.src = url
  })
}

// Checks the chosen file and returns a smaller JPEG copy. Redrawing it also removes
// the camera metadata, including any GPS position.
export function preparePanorama (file) {
  return new Promise((resolve, reject) => {
    if (!file || !/^image\//.test(file.type)) return reject(new Error('Please choose an image file.'))
    if (file.size > PANORAMA_MAX_INPUT_MB * 1024 * 1024) {
      return reject(new Error(`Please choose a file under ${PANORAMA_MAX_INPUT_MB} MB.`))
    }
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('We could not read this image.'))
    }
    img.onload = () => {
      URL.revokeObjectURL(url)
      const problem = checkPanoramaShape(img.width, img.height)
      if (problem) return reject(new Error(problem))
      const size = panoramaTargetSize(img.width, img.height)
      const canvas = document.createElement('canvas')
      canvas.width = size.width
      canvas.height = size.height
      canvas.getContext('2d').drawImage(img, 0, 0, size.width, size.height)
      canvas.toBlob(blob => {
        if (!blob) return reject(new Error('We could not process this image.'))
        resolve(new File([blob], '360.jpg', { type: 'image/jpeg' }))
      }, 'image/jpeg', 0.85)
    }
    img.src = url
  })
}
