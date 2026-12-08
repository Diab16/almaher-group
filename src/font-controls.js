import { config } from './config.js'
import { strings } from './strings.js'

const sizeStorageKey = 'almaher.fontSize'

function clampSize(value) {
  const num = Number(value)
  if (!Number.isFinite(num)) return config.defaultFontSize
  return Math.min(config.maxFontSize, Math.max(config.minFontSize, Math.round(num)))
}

/** Create reusable font size controls bound to a single file's override state. */
export function createFileFontSizeFields(file, labelName, { getFontSize, setFileFontSize, onChange }) {
  const container = document.createElement('div')
  container.className = 'space-y-1'

  const sizeRow = document.createElement('div')
  sizeRow.className = 'flex flex-wrap items-center gap-2 text-sm'
  const sizeLabel = document.createElement('span')
  sizeLabel.className = 'font-semibold'
  sizeLabel.textContent = strings.perPhotoFontSizeLabel
  const sizeOutput = document.createElement('output')
  sizeOutput.className = 'font-semibold tabular-nums'
  const resetFileSize = document.createElement('button')
  resetFileSize.type = 'button'
  resetFileSize.textContent = strings.useGlobalSize
  resetFileSize.className = 'ms-auto min-h-11 rounded-md px-2 text-xs font-semibold hover:bg-surface'
  sizeRow.append(sizeLabel, sizeOutput, resetFileSize)

  const range = document.createElement('input')
  range.type = 'range'
  range.dir = 'ltr'
  range.min = String(config.minFontSize)
  range.max = String(config.maxFontSize)
  range.step = String(config.fontSizeStep)
  range.className = 'block min-h-11 w-full accent-navy'
  range.setAttribute('aria-label', `${strings.perPhotoFontSizeLabel} - ${labelName}`)

  function sync() {
    const settings = getFontSize(file)
    range.value = String(settings.fontSize)
    sizeOutput.value = settings.hasOverride
      ? strings.fontSizeValue(settings.overrideSize)
      : `${strings.fontSizeValue(settings.fontSize)} (${strings.useGlobalSize})`
    resetFileSize.hidden = !settings.hasOverride
    return settings
  }

  function setDisabled(disabled) {
    range.disabled = disabled
    resetFileSize.disabled = disabled
  }

  range.addEventListener('input', () => {
    sizeOutput.value = strings.fontSizeValue(range.valueAsNumber)
    resetFileSize.hidden = false
  })
  range.addEventListener('change', () => {
    setFileFontSize(file, range.valueAsNumber)
    onChange?.()
  })
  resetFileSize.addEventListener('click', () => {
    setFileFontSize(file, undefined)
    onChange?.()
  })

  sync()
  container.append(sizeRow, range)
  return { element: container, sync, setDisabled }
}

/** Configure global and per-image font size controls. */
export function setupFontControls(photos, projectInput, handlers = {}) {
  const sizeInput = document.querySelector('#font-size')
  const sizeOutput = document.querySelector('#font-size-value')
  const resetSizeButton = document.querySelector('#reset-font-size')
  const previewTitle = document.querySelector('#font-preview-title')
  const previewPhone = document.querySelector('#font-preview-phone')
  const perPhotoSection = document.querySelector('#per-photo-fonts')
  const customCountBadge = document.querySelector('#custom-font-count')
  const applyAllButton = document.querySelector('#apply-font-all')
  const perPhotoList = document.querySelector('#per-photo-font-list')

  sizeInput.min = String(config.minFontSize)
  sizeInput.max = String(config.maxFontSize)
  sizeInput.step = String(config.fontSizeStep)

  let globalSize = config.defaultFontSize
  try {
    const storedSize = localStorage.getItem(sizeStorageKey)
    if (storedSize !== null) globalSize = clampSize(storedSize)
  } catch {
    // Remembering font size preference is optional.
  }

  sizeInput.value = String(globalSize)

  let overrides = new WeakMap()
  const rowUpdaters = new WeakMap()

  function getFontSize(file) {
    const overrideSize = file ? overrides.get(file) : undefined
    return {
      fontSize: overrideSize ?? globalSize,
      overrideSize,
      hasOverride: overrideSize !== undefined,
    }
  }

  function updateGlobalReadout() {
    sizeOutput.value = strings.fontSizeValue(globalSize)
    resetSizeButton.hidden = globalSize === config.defaultFontSize
    const previewPx = Math.round(globalSize * 0.56)
    const phonePx = Math.max(11, Math.round(previewPx * 29 / 32))
    previewTitle.textContent = projectInput.value.trim() || strings.projectHint
    previewTitle.style.fontSize = `${previewPx}px`
    previewPhone.textContent = config.phoneNumbers[0] ?? ''
    previewPhone.style.fontSize = `${phonePx}px`
  }

  function updateOverrideSummary() {
    let customCount = 0
    for (const file of Array.from(photos.files)) {
      if (getFontSize(file).hasOverride) customCount++
    }
    customCountBadge.textContent = customCount ? strings.customFontCount(customCount) : ''
    customCountBadge.hidden = customCount === 0
    applyAllButton.hidden = customCount === 0
  }

  function syncAllRows() {
    for (const file of Array.from(photos.files)) {
      rowUpdaters.get(file)?.()
    }
    updateOverrideSummary()
  }

  function setFileFontSize(file, size) {
    if (size === undefined || size === null) {
      overrides.delete(file)
    } else {
      overrides.set(file, clampSize(size))
    }
    rowUpdaters.get(file)?.()
    updateOverrideSummary()
  }

  function buildPerPhotoList() {
    perPhotoList.replaceChildren()
    const files = Array.from(photos.files)
    perPhotoSection.hidden = files.length === 0
    if (!files.length) {
      updateOverrideSummary()
      return
    }
    for (const file of files) {
      const item = document.createElement('li')
      item.className = 'space-y-1 rounded-md border border-rule bg-white p-3'

      const name = document.createElement('bdi')
      name.className = 'block truncate text-sm font-semibold'
      name.textContent = file.name

      const fields = createFileFontSizeFields(file, file.name, {
        getFontSize,
        setFileFontSize,
        onChange: () => handlers.onFileChange?.(file),
      })
      rowUpdaters.set(file, fields.sync)
      item.append(name, fields.element)
      perPhotoList.append(item)
    }
    updateOverrideSummary()
  }

  function saveGlobalSize(size) {
    globalSize = clampSize(size)
    sizeInput.value = String(globalSize)
    try {
      localStorage.setItem(sizeStorageKey, String(globalSize))
    } catch {
      // Optional preference storage.
    }
    updateGlobalReadout()
    syncAllRows()
  }

  sizeInput.addEventListener('input', () => {
    globalSize = clampSize(sizeInput.valueAsNumber)
    updateGlobalReadout()
    syncAllRows()
  })

  sizeInput.addEventListener('change', () => {
    saveGlobalSize(sizeInput.valueAsNumber)
    handlers.onGlobalChange?.()
  })

  resetSizeButton.addEventListener('click', () => {
    saveGlobalSize(config.defaultFontSize)
    handlers.onGlobalChange?.()
  })

  applyAllButton.addEventListener('click', () => {
    const affected = Array.from(photos.files).filter(file => getFontSize(file).hasOverride)
    overrides = new WeakMap()
    syncAllRows()
    handlers.onClearAll?.(affected)
  })

  projectInput.addEventListener('input', updateGlobalReadout)
  photos.addEventListener('change', () => {
    overrides = new WeakMap()
    buildPerPhotoList()
  })

  updateGlobalReadout()
  buildPerPhotoList()

  return {
    getFontSize,
    createCardFields(file, labelName, onChange) {
      return createFileFontSizeFields(file, labelName, { getFontSize, setFileFontSize, onChange })
    },
  }
}
