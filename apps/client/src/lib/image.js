export const MAX_IMAGE_CHARS = 1_500_000
export const MAX_IMAGE_EDGE = 640
export const IMPORT_MAX_CHARS = 200_000

export async function blobToDataUrl(blob) {
  try {
    const bitmap = await createImageBitmap(blob)
    const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/png')
  } catch {
    throw new Error('img.read')
  }
}

export async function prepareImage(blob) {
  const dataUrl = await blobToDataUrl(blob)
  if (dataUrl.length > MAX_IMAGE_CHARS) throw new Error('img.large')
  return dataUrl
}

export function urlFromTransfer(dt) {
  const moz = dt.getData('text/x-moz-url')
  if (moz) {
    const [, image] = moz.split('\n')
    if (image) return image.trim()
  }
  const list = dt.getData('text/uri-list')
  if (list) return list.split('\n')[0].trim()
  const html = dt.getData('text/html')
  const img = html?.match(/<img[^>]+src=["']([^"']+)["']/i)
  if (img) return img[1]
  const text = dt.getData('text/plain')?.trim() ?? ''
  return /^https?:\/\/\S+$|^data:image\//i.test(text) ? text : ''
}

export function safeUrl(raw) {
  try {
    const url = new URL(raw, location.href)
    return ['http:', 'https:', 'data:'].includes(url.protocol) ? url.href : ''
  } catch {
    return ''
  }
}

/* A dropped file, or an image dragged from another tab / site. */
export async function blobFromTransfer(dt) {
  if (!dt) throw new Error('img.drop')

  const item = [...(dt.items ?? [])].find((entry) => entry.kind === 'file')
  const file = item?.getAsFile() ?? dt.files?.[0] ?? null
  if (file) {
    if (!file.type.startsWith('image/')) throw new Error('img.notImage')
    return file
  }

  const url = safeUrl(urlFromTransfer(dt))
  if (!url) throw new Error('img.drop')

  let res
  try {
    res = await fetch(url, { credentials: 'omit' })
  } catch {
    throw new Error('img.blocked')
  }
  if (!res.ok) throw new Error('img.download')

  let blob
  try {
    blob = await res.blob()
  } catch {
    throw new Error('img.download')
  }
  if (!blob.type.startsWith('image/')) throw new Error('img.link')
  return blob
}

export function fileAsImage(file) {
  if (!file) return null
  if (!file.type.startsWith('image/')) throw new Error('img.notImage')
  return file
}
