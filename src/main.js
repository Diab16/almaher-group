import { setupCropEditor } from './crop-editor.js'
import { setupFontControls } from './font-controls.js'
import { brandPhoto } from './brand.js'
import { config } from './config.js'
import { strings } from './strings.js'

const form = document.querySelector('#batch')
const controls = form.querySelector('fieldset')
const project = document.querySelector('#project')
const photos = document.querySelector('#photos')
const cropSettings = setupCropEditor(photos)
const shareButton = document.querySelector('#share')
let shareFiles = []
const start = document.querySelector('#start')
const list = document.querySelector('#results')
const status = document.querySelector('#status')
const empty = document.querySelector('#empty')
const downloads = document.querySelector('#downloads')
const downloadStatus = document.querySelector('#download-status')
const zipButton = document.querySelector('#save-zip')
const nameKey = 'almaher.projectName'
const results = []
let batchGeneration = 0
let globalSyncGeneration = 0

const installButton = document.querySelector('#install')
const standalone = window.matchMedia('(display-mode: standalone)')
let installPrompt

function clearInstallPrompt() {
  installPrompt = null
  installButton.hidden = true
}

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault()
  if (standalone.matches || navigator.standalone) return
  installPrompt = event
  installButton.hidden = false
})
window.addEventListener('appinstalled', clearInstallPrompt)
standalone.addEventListener('change', () => {
  if (standalone.matches) clearInstallPrompt()
})
installButton.addEventListener('click', async () => {
  const prompt = installPrompt
  if (!prompt) return
  clearInstallPrompt()
  try {
    await prompt.prompt()
  } catch {
    // The browser can withdraw the prompt before the tap.
  }
})

document.title = strings.appName
for (const element of document.querySelectorAll('[data-copy]')) {
  element.textContent = strings[element.dataset.copy]
}
const logo = document.querySelector('#logo')
logo.alt = strings.company
for (const number of config.phoneNumbers) {
  const phone = document.createElement('bdi')
  phone.dir = 'ltr'
  phone.textContent = number
  document.querySelector('#phones').append(phone)
}
project.placeholder = strings.projectHint
try {
  project.value = localStorage.getItem(nameKey) ?? ''
} catch {
  // Storage can be disabled in private browsing.
}

function refreshShareButton() {
  shareFiles = []
  shareButton.hidden = true
  if (!navigator.share || !navigator.canShare) return
  const readyFiles = results.filter(result => result.blob).map(result =>
    new File([result.blob], result.filename, { type: 'image/jpeg' }))
  if (!readyFiles.length) return
  shareFiles = readyFiles
  shareButton.hidden = !navigator.canShare({ files: shareFiles })
}

async function rerenderResult(result) {
  if (!result?.file) return
  const version = (result.renderVersion ?? 0) + 1
  result.renderVersion = version
  const batchAtStart = batchGeneration
  result.setBusy?.(true, strings.updatingPhoto)
  try {
    const { position, ratio, degrees } = cropSettings(result.file)
    const { fontSize } = fontControls.getFontSize(result.file)
    const blob = await brandPhoto(result.file, result.projectName, config, position, ratio, degrees, fontSize)
    if (batchAtStart !== batchGeneration || result.renderVersion !== version) return
    const nextUrl = URL.createObjectURL(blob)
    const prevUrl = result.url
    result.blob = blob
    result.url = nextUrl
    result.updateMedia?.(nextUrl)
    if (prevUrl) URL.revokeObjectURL(prevUrl)
    result.setBusy?.(false, '')
    refreshShareButton()
  } catch (error) {
    if (batchAtStart !== batchGeneration || result.renderVersion !== version) return
    const knownErrors = [strings.logoError, strings.fontError, strings.photoError]
    const message = knownErrors.includes(error?.message) ? error.message : strings.exportError
    result.setBusy?.(false, message, true)
  }
}

async function syncResultsForFiles(targetResults) {
  if (!targetResults.length) return
  const syncId = ++globalSyncGeneration
  const batchAtStart = batchGeneration
  for (const result of targetResults) {
    if (syncId !== globalSyncGeneration || batchAtStart !== batchGeneration) return
    result.syncCard?.()
    await rerenderResult(result)
  }
}

const fontControls = setupFontControls(photos, project, {
  onFileChange(file) {
    const match = results.find(result => result.file === file && result.blob)
    if (!match) return
    match.syncCard?.()
    rerenderResult(match)
  },
  onGlobalChange() {
    if (!results.length) return
    const targets = results.filter(result => {
      if (!result.blob || !result.file) return false
      return !fontControls.getFontSize(result.file).hasOverride
    })
    for (const result of results) result.syncCard?.()
    syncResultsForFiles(targets)
  },
  onClearAll(affectedFiles) {
    if (!results.length) return
    const affectedSet = new Set(affectedFiles)
    const targets = results.filter(result => result.blob && affectedSet.has(result.file))
    for (const result of results) result.syncCard?.()
    syncResultsForFiles(targets)
  },
})

function setError(input, message) {
  const hint = document.getElementById(`${input.id}-error`)
  hint.textContent = message
  hint.hidden = !message
  input.setAttribute('aria-invalid', String(Boolean(message)))
}

project.addEventListener('input', () => {
  setError(project, '')
  try {
    localStorage.setItem(nameKey, project.value.trim())
  } catch {
    // Remembering the name is optional.
  }
})
photos.addEventListener('change', () => {
  setError(photos, '')
  const count = photos.files.length
  document.querySelector('#choose').textContent = count ? strings.replace : strings.choose
  document.querySelector('#selection').textContent = count ? strings.selected(count) : strings.emptySelection
})

function jpegFilename(source, position) {
  const basename = source.split(/[\\/]/).pop()
  const stem = basename.replace(/\.[^.]*$/, '').normalize('NFC')
    .replace(/[<>:"|?*\p{Cc}\p{Bidi_Control}]/gu, '_')
    .replace(/^[.\s]+|[.\s]+$/gu, '')
  const shortName = Array.from(stem).slice(0, 56).join('') || strings.photo
  return `${String(position).padStart(3, '0')}-${shortName}.jpg`
}

function clearResults() {
  batchGeneration++
  globalSyncGeneration++
  shareFiles = []
  shareButton.hidden = true
  downloads.hidden = true
  downloadStatus.textContent = ''
  list.replaceChildren()
  for (const result of results) {
    if (result.url) URL.revokeObjectURL(result.url)
  }
  results.length = 0
}

function buildCardFontEditor(result) {
  const details = document.createElement('details')
  details.className = 'mt-2 rounded-md border border-rule bg-surface/60 px-3 py-1'

  const summary = document.createElement('summary')
  summary.className = 'flex min-h-11 cursor-pointer items-center justify-between gap-2 text-sm font-semibold'
  const summaryLabel = document.createElement('span')
  summaryLabel.textContent = strings.customizePhotoFont
  const summaryBadge = document.createElement('span')
  summaryBadge.className = 'text-xs text-muted'
  summary.append(summaryLabel, summaryBadge)

  const body = document.createElement('div')
  body.className = 'space-y-2 pb-2 pt-1'

  const cardStatus = document.createElement('p')
  cardStatus.setAttribute('role', 'status')
  cardStatus.className = 'text-xs font-semibold text-muted'
  cardStatus.hidden = true

  const fields = fontControls.createCardFields(result.file, result.name, () => {
    syncCard()
    rerenderResult(result)
  })

  function syncCard() {
    const settings = fields.sync()
    summaryBadge.textContent = settings.hasOverride
      ? strings.fontSizeValue(settings.fontSize)
      : `${strings.fontSizeValue(settings.fontSize)} (${strings.useGlobalSize})`
  }

  result.syncCard = syncCard
  result.setBusy = (busy, message, isError = false) => {
    fields.setDisabled(busy)
    cardStatus.hidden = !message
    cardStatus.textContent = message
    cardStatus.className = isError ? 'text-xs font-semibold text-error' : 'text-xs font-semibold text-muted'
  }

  syncCard()
  body.append(fields.element, cardStatus)
  details.append(summary, body)
  return details
}

function showResult(result) {
  const row = document.createElement('li')
  const filename = document.createElement('bdi')
  filename.className = 'break-all font-semibold'
  filename.textContent = result.name

  if (result.url) {
    const image = document.createElement('img')
    image.src = result.url
    image.alt = strings.preview(result.name)
    image.className = 'mb-2 max-h-96 w-full rounded-md bg-surface object-contain'
    image.loading = 'lazy'
    const link = document.createElement('a')
    link.href = result.url
    link.download = result.filename
    link.textContent = strings.downloadPhoto
    link.setAttribute('aria-label', strings.downloadNamedPhoto(result.filename))
    link.className = 'inline-flex min-h-11 shrink-0 items-center rounded px-2 font-semibold underline underline-offset-4 hover:bg-surface focus-visible:outline-2'
    result.updateMedia = url => {
      image.src = url
      link.href = url
    }
    const caption = document.createElement('div')
    caption.className = 'flex flex-wrap items-center justify-between gap-x-3'
    caption.append(filename, link)
    row.append(image, caption, buildCardFontEditor(result))
  } else {
    row.className = 'rounded-md border border-error/40 px-4 py-3'
    const error = document.createElement('p')
    error.className = 'text-error'
    error.textContent = result.error
    row.append(filename, error)
  }
  list.append(row)
}

form.addEventListener('submit', async event => {
  event.preventDefault()
  if (controls.disabled) return
  const projectName = project.value.trim()
  const files = Array.from(photos.files)
  setError(project, projectName ? '' : strings.needName)
  setError(photos, files.length ? '' : strings.needPhotos)
  if (!projectName || !files.length) {
    const invalid = projectName ? photos : project
    invalid.focus()
    return
  }

  controls.disabled = true
  try {
    project.value = projectName
    clearResults()
    empty.hidden = true
    start.textContent = strings.working
    status.textContent = strings.progress(0, files.length)
    let ready = 0
    for (const file of files) {
      let result
      try {
        const { position, ratio, degrees } = cropSettings(file)
        const { fontSize } = fontControls.getFontSize(file)
        const blob = await brandPhoto(file, projectName, config, position, ratio, degrees, fontSize)
        const filename = jpegFilename(file.name, results.length + 1)
        result = { file, name: file.name, filename, projectName, blob, url: URL.createObjectURL(blob) }
        ready++
      } catch (error) {
        const knownErrors = [strings.logoError, strings.fontError, strings.photoError]
        const message = knownErrors.includes(error?.message) ? error.message : strings.exportError
        result = { file, name: file.name, projectName, error: message }
      }
      results.push(result)
      showResult(result)
      status.textContent = strings.progress(results.length, files.length)
    }
    refreshShareButton()
    downloads.hidden = ready === 0
    status.textContent = strings.finished(ready, files.length - ready)
  } finally {
    start.textContent = strings.start
    controls.disabled = false
  }
})

document.querySelector('#save-photos').addEventListener('click', () => {
  if (downloads.hidden) return
  for (const link of list.querySelectorAll('a[download]')) link.click()
  downloadStatus.textContent = strings.separateHint
})

zipButton.addEventListener('click', async () => {
  if (downloads.hidden || zipButton.disabled) return
  zipButton.disabled = true
  controls.disabled = true
  downloadStatus.textContent = strings.packing
  try {
    const { default: JSZip } = await import('jszip')
    const zip = new JSZip()
    for (const result of results) {
      if (result.blob) zip.file(result.filename, result.blob)
    }
    const archive = await zip.generateAsync({ type: 'blob', compression: 'STORE' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(archive)
    link.download = strings.zipFilename
    try {
      document.body.append(link)
      link.click()
    } finally {
      link.remove()
      // Allow the browser time to consume the download before releasing the archive.
      setTimeout(() => URL.revokeObjectURL(link.href), 60_000)
    }
    downloadStatus.textContent = ''
  } catch {
    downloadStatus.textContent = strings.zipError
  } finally {
    controls.disabled = false
    zipButton.disabled = false
  }
})

shareButton.addEventListener('click', async () => {
  try {
    await navigator.share({ files: shareFiles })
  } catch (error) {
    if (error.name !== 'AbortError') downloadStatus.textContent = strings.shareError
  }
})
