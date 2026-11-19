import { cropRatios, cropRect, drawCrop } from './crop.js'
import { strings } from './strings.js'

const logoCache = new Map()
const font = size => `700 ${size}px Cairo`

function loadLogo(url) {
  if (!logoCache.has(url)) {
    const logo = new Image()
    logo.src = url
    logoCache.set(url, logo.decode().then(() => logo).catch(cause => {
      logoCache.delete(url)
      throw new Error(strings.logoError, { cause })
    }))
  }
  return logoCache.get(url)
}

async function loadFont() {
  try {
    const samples = [
      ['400 32px Cairo', 'مشروع'],
      [font(29), '+0123456789'],
    ]
    for (const [face, sample] of samples) {
      const faces = await document.fonts.load(face, sample)
      if (!faces.length) throw new Error()
    }
  } catch (cause) {
    throw new Error(strings.fontError, { cause })
  }
}

function drawLogo(ctx, width, logo, corner, navy) {
  const inset = width * 0.037
  const top = 58
  const logoWidth = Math.min(width * 0.35, 510) * 0.72
  const logoHeight = logoWidth * logo.naturalHeight / logo.naturalWidth
  const atLeft = corner === 'top-left'
  const x = atLeft ? inset : width - logoWidth - inset

  // Scale the diagonal fade independently along the top and side edges.
  ctx.save()
  ctx.translate(atLeft ? 0 : width, 0)
  const shadeWidth = inset + logoWidth * 2.2
  const shadeHeight = top + logoHeight * 3.5
  ctx.scale(atLeft ? shadeWidth : -shadeWidth, shadeHeight)
  const shade = ctx.createLinearGradient(0, 0, 0.5, 0.5)
  shade.addColorStop(0, navy + '99')
  shade.addColorStop(0.5, navy + '7a')
  shade.addColorStop(0.75, navy + '40')
  shade.addColorStop(0.92, navy + '0d')
  shade.addColorStop(1, navy + '00')
  ctx.fillStyle = shade
  ctx.fillRect(0, 0, 1, 1)
  ctx.restore()
  ctx.drawImage(logo, x, top, logoWidth, logoHeight)
}

// Break at a word boundary when possible and keep combining marks with their letters.
function splitLine(ctx, text, width, suffix = '') {
  const segments = new Intl.Segmenter('ar', { granularity: 'grapheme' }).segment(text)
  let end = 0
  let wordEnd = 0
  for (const { segment, index } of segments) {
    if (/\s/u.test(segment)) wordEnd = index
    if (ctx.measureText(text.slice(0, index + segment.length) + suffix).width > width) break
    end = index + segment.length
  }
  const cut = end < text.length && wordEnd > 0 ? wordEnd : end
  return [text.slice(0, cut).trimEnd() + suffix, text.slice(cut).trimStart()]
}

function layoutTitle(ctx, title, width) {
  ctx.direction = 'rtl'
  for (let size = 32; size >= 24; size -= 2) {
    ctx.font = `400 ${size}px Cairo`
    if (ctx.measureText(title).width <= width) return [title]
  }
  const [first, rest] = splitLine(ctx, title, width)
  const last = ctx.measureText(rest).width <= width ? rest : splitLine(ctx, rest, width, '…')[0]
  return [first, last]
}

// Speech bubble and handset, sized in the same short-edge units as the footer.
function drawContactIcon(ctx, x, y) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(2, 2)
  const bubble = new Path2D('M -10 7 A 12 12 0 1 1 -6 10.5 L -12 12 Z')
  ctx.fillStyle = '#36ad57'
  ctx.fill(bubble)
  ctx.strokeStyle = 'white'
  ctx.lineWidth = 1.8
  ctx.stroke(bubble)
  ctx.fillStyle = 'white'
  ctx.fill(new Path2D('M -6 -6 Q -5 -8 -3 -7 L -1 -3 L -3 -1 Q -1 2 2 3 L 4 1 L 8 3 Q 7 7 4 7 Q -3 6 -7 -2 Q -8 -5 -6 -6 Z'))
  ctx.restore()
}

function drawFooter(ctx, width, height, projectName, phoneNumber, navy) {
  const padding = width * 0.037
  const iconX = width - padding - 26
  const numberRight = iconX - 38
  const lineHeight = 38
  const footerHeight = 116
  const center = height - footerHeight / 2
  ctx.font = font(29)
  ctx.direction = 'ltr'
  const numberWidth = phoneNumber ? Math.min(width * 0.37, ctx.measureText(phoneNumber).width) : 0
  const contactWidth = phoneNumber ? width - padding - numberRight + numberWidth + 20 : 0
  const titleWidth = width - 2 * padding - contactWidth
  const lines = layoutTitle(ctx, projectName.trim(), titleWidth)

  ctx.fillStyle = navy + 'd1'
  ctx.fillRect(0, height - footerHeight, width, footerHeight)
  ctx.fillStyle = 'white'
  function drawLine(text, x, y, maxWidth) {
    const metrics = ctx.measureText(text)
    ctx.fillText(text, x, y + (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2, maxWidth)
  }

  ctx.textAlign = 'left'
  lines.forEach((line, i) => drawLine(line, padding, center + (i - (lines.length - 1) / 2) * lineHeight, titleWidth))
  if (!phoneNumber) return

  ctx.textAlign = 'right'
  ctx.font = font(29)
  ctx.direction = 'ltr'
  drawLine(phoneNumber, numberRight, center, numberWidth)
  drawContactIcon(ctx, iconX, center)
}

function encodeJpeg(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob?.type === 'image/jpeg') resolve(blob)
      else reject(new Error(strings.exportError))
    }, 'image/jpeg', 0.9)
  })
}

export async function brandPhoto(file, projectName, config, cropPosition, ratio = cropRatios.portrait, degrees = 0) {
  const [logo] = await Promise.all([loadLogo(config.logoPath), loadFont()])
  let photo
  try {
    photo = await createImageBitmap(file)
  } catch (cause) {
    throw new Error(strings.photoError, { cause })
  }

  const canvas = document.createElement('canvas')
  try {
    const rect = cropRect(photo, cropPosition, ratio, degrees)
    if (cropPosition !== undefined) {
      const unit = Math.max(1, Math.floor(Math.min(rect.height / ratio.height, config.maxImageSize / Math.max(ratio.width, ratio.height))))
      canvas.width = unit * ratio.width
      canvas.height = unit * ratio.height
    } else {
      const fit = Math.min(1, config.maxImageSize / Math.max(photo.width, photo.height))
      canvas.width = Math.max(1, Math.round(photo.width * fit))
      canvas.height = Math.max(1, Math.round(photo.height * fit))
    }
    const ctx = canvas.getContext('2d', { alpha: false })
    ctx.fillStyle = 'white'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    drawCrop(ctx, photo, rect)
    photo.close()
    photo = null

    // Lay out the overlays in units of one thousandth of the short edge.
    const scale = Math.min(canvas.width, canvas.height) / 1000
    const width = canvas.width / scale
    const height = canvas.height / scale
    ctx.scale(scale, scale)
    const navy = getComputedStyle(document.documentElement).getPropertyValue('--color-navy').trim()
    drawLogo(ctx, width, logo, config.logoCorner, navy)
    drawFooter(ctx, width, height, projectName, config.phoneNumbers[0], navy)
    return await encodeJpeg(canvas)
  } catch (cause) {
    throw new Error(strings.exportError, { cause })
  } finally {
    photo?.close()
    canvas.width = canvas.height = 0
  }
}
