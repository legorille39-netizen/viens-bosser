import { formatFileSize } from './utils'

const MAX_PDF_SIZE = 15 * 1024 * 1024
const MAX_IMAGE_SIZE = 22 * 1024 * 1024

function readAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(new Error('Impossible de lire ce fichier.'))
    reader.readAsDataURL(file)
  })
}

function loadImage(source) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Cette photo ne peut pas être lue. Essaie un JPG ou un PNG.'))
    image.src = source
  })
}

function canvasToDataUrl(canvas, quality) {
  return canvas.toDataURL('image/jpeg', quality)
}

async function compressImage(file) {
  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error(`Cette photo est trop lourde (${formatFileSize(file.size)}). La limite est de 22 Mo.`)
  }
  const original = await readAsDataURL(file)
  let image
  try {
    image = await loadImage(original)
  } catch (error) {
    throw new Error('Format de photo non pris en charge. Utilise une photo JPG, PNG ou WebP.')
  }

  const maxSide = 1700
  let width = image.naturalWidth || image.width
  let height = image.naturalHeight || image.height
  if (!width || !height) throw new Error('La photo semble vide.')

  const ratio = Math.min(1, maxSide / Math.max(width, height))
  width = Math.round(width * ratio)
  height = Math.round(height * ratio)

  let canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, width, height)
  context.drawImage(image, 0, 0, width, height)

  let dataUrl = canvasToDataUrl(canvas, 0.84)
  // Si la photo reste lourde après compression, on réduit encore un peu.
  if (dataUrl.length > 5_000_000) {
    canvas = document.createElement('canvas')
    const smallWidth = Math.round(width * 0.75)
    const smallHeight = Math.round(height * 0.75)
    canvas.width = smallWidth
    canvas.height = smallHeight
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, smallWidth, smallHeight)
    ctx.drawImage(image, 0, 0, smallWidth, smallHeight)
    dataUrl = canvasToDataUrl(canvas, 0.72)
  }

  return {
    data: dataUrl.split(',')[1],
    preview: dataUrl,
    mimeType: 'image/jpeg',
    compressedSize: Math.round((dataUrl.length * 3) / 4),
  }
}

export async function prepareDocument(file) {
  if (!file) throw new Error('Choisis d’abord un PDF ou une photo.')
  const type = file.type || ''
  const isPdf = type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
  const isImage = type.startsWith('image/') || /\.(jpe?g|png|webp|heic|heif)$/i.test(file.name)

  if (isPdf) {
    if (file.size > MAX_PDF_SIZE) {
      throw new Error(`Ce PDF est trop lourd (${formatFileSize(file.size)}). La limite est de 15 Mo pour un envoi direct.`)
    }
    const dataUrl = await readAsDataURL(file)
    const data = dataUrl.split(',')[1]
    if (!data) throw new Error('Ce PDF semble vide ou protégé.')
    return {
      data,
      preview: null,
      mimeType: 'application/pdf',
      name: file.name,
      size: file.size,
      kind: 'pdf',
    }
  }

  if (isImage) {
    const compressed = await compressImage(file)
    return {
      data: compressed.data,
      preview: compressed.preview,
      mimeType: compressed.mimeType,
      name: file.name,
      size: compressed.compressedSize || file.size,
      originalSize: file.size,
      kind: 'image',
    }
  }

  throw new Error('Format non reconnu. Choisis un PDF ou une photo (JPG, PNG).')
}

export const FILE_ACCEPT = 'application/pdf,image/jpeg,image/png,image/webp,image/heic,image/heif'
