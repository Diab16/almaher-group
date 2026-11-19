import { cropRatios, cropRect, drawCrop } from './crop.js'
import { strings } from './strings.js'

function paint(canvas, bitmap, position, ratio, degrees) {
  const rect = cropRect(bitmap, position, ratio, degrees)
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  drawCrop(ctx, bitmap, rect)
}

export function setupCropEditor(photos) {
  const selector = document.querySelector('#crop-ratio')
  const list = document.querySelector('#crop-list')
  const dialog = document.querySelector('#crop-editor')
  const frame = document.querySelector('#crop-frame')
  const hint = document.querySelector('#crop-hint')
  const angle = document.querySelector('#straighten')
  const resetTilt = document.querySelector('#reset-tilt')
  const angleValue = document.querySelector('#angle-value')
  const save = document.querySelector('#crop-save')
  let positions = new WeakMap()

  function settings(file) {
    const ratio = cropRatios[selector.value]
    const saved = positions.get(file)?.get(ratio)
    return { ratio, position: ratio && (saved?.position ?? 0.5), degrees: saved?.degrees ?? 0 }
  }
  let generation = 0
  let active = null
  let drag = null

  function move(delta) {
    if (!active?.bitmap) return
    active.position = Math.max(0, Math.min(1, active.position + delta))
    paint(frame, active.bitmap, active.position, active.ratio, active.degrees)
  }

  function updateFrame(edit) {
    const rect = cropRect(edit.bitmap, edit.position, edit.ratio, edit.degrees)
    edit.horizontal = rect.travelX > rect.travelY
    edit.travel = edit.horizontal ? rect.travelX / rect.width : rect.travelY / rect.height
    paint(frame, edit.bitmap, edit.position, edit.ratio, edit.degrees)
    hint.textContent = edit.travel ? strings.cropHint : strings.cropFits
  }

  function setTilt(degrees) {
    if (!active?.bitmap) return
    active.degrees = degrees
    angle.value = degrees
    resetTilt.disabled = degrees === 0
    angleValue.value = strings.angle(active.degrees)
    updateFrame(active)
  }

  angle.oninput = () => setTilt(angle.valueAsNumber)
  resetTilt.onclick = () => setTilt(0)

  async function open(file, thumbnail) {
    const edit = { file, thumbnail, ...settings(file) }
    frame.width = 120 * edit.ratio.width
    frame.height = 120 * edit.ratio.height
    angle.value = edit.degrees
    angleValue.value = strings.angle(edit.degrees)
    angle.disabled = true
    resetTilt.disabled = true
    active = edit
    save.disabled = true
    hint.textContent = ''
    frame.getContext('2d').clearRect(0, 0, frame.width, frame.height)
    dialog.showModal()
    try {
      const bitmap = await createImageBitmap(file)
      if (active !== edit || !dialog.open) {
        bitmap.close()
        return
      }
      edit.bitmap = bitmap
      updateFrame(edit)
      angle.disabled = false
      resetTilt.disabled = edit.degrees === 0
      save.disabled = false
      frame.focus()
    } catch {
      if (active === edit) hint.textContent = strings.photoError
    }
  }

  dialog.addEventListener('close', () => {
    active?.bitmap?.close()
    active = null
    drag = null
  })
  document.querySelector('#crop-cancel').onclick = () => dialog.close()
  save.onclick = () => {
    if (!positions.has(active.file)) positions.set(active.file, new Map())
    positions.get(active.file).set(active.ratio, { position: active.position, degrees: active.degrees })
    paint(active.thumbnail, active.bitmap, active.position, active.ratio, active.degrees)
    dialog.close()
  }
  frame.onkeydown = event => {
    if (!active?.travel) return
    const keys = active.horizontal ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown']
    const index = keys.indexOf(event.key)
    if (index < 0) return
    event.preventDefault()
    move(index === 0 ? 0.05 : -0.05)
  }
  frame.onpointerdown = event => {
    if (!active?.travel || !event.isPrimary || event.button !== 0) return
    frame.setPointerCapture(event.pointerId)
    drag = { id: event.pointerId, coordinate: active.horizontal ? event.clientX : event.clientY }
  }
  frame.onpointermove = event => {
    if (drag?.id !== event.pointerId) return
    const coordinate = active.horizontal ? event.clientX : event.clientY
    const size = active.horizontal ? frame.clientWidth : frame.clientHeight
    move((drag.coordinate - coordinate) / (size * active.travel))
    drag.coordinate = coordinate
  }
  frame.onlostpointercapture = () => { drag = null }

  async function refresh() {
    const version = ++generation
    list.replaceChildren()
    list.hidden = selector.value === 'original' || !photos.files.length
    document.querySelector('#crop-instruction').hidden = list.hidden
    if (list.hidden) return
    for (const file of Array.from(photos.files)) {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'min-w-0 rounded-md border border-rule p-1 hover:border-navy'
      button.setAttribute('aria-label', strings.editPhoto(file.name))
      const thumbnail = document.createElement('canvas')
      const { position, ratio, degrees } = settings(file)
      thumbnail.width = 36 * ratio.width
      thumbnail.height = 36 * ratio.height
      thumbnail.className = 'block w-full rounded bg-surface'
      const name = document.createElement('bdi')
      name.textContent = file.name
      name.className = 'block truncate text-sm'
      button.append(thumbnail, name)
      try {
        const bitmap = await createImageBitmap(file)
        try {
          if (version !== generation) return
          paint(thumbnail, bitmap, position, ratio, degrees)
        } finally {
          bitmap.close()
        }
        button.onclick = () => open(file, thumbnail)
      } catch {
        if (version !== generation) return
        button.disabled = true
        button.append(strings.photoError)
      }
      list.append(button)
    }
  }

  photos.addEventListener('change', () => {
    positions = new WeakMap()
    refresh()
  })
  selector.addEventListener('change', refresh)
  return settings
}
