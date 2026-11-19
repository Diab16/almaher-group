export const cropRatios = {
  portrait: { width: 4, height: 5 },
  landscape: { width: 5, height: 4 },
}

// Fit the rotated frame's bounding box inside the decoded photo.
export function cropRect(photo, position, ratio = cropRatios.portrait, degrees = 0) {
  if (position === undefined) {
    return { x: 0, y: 0, width: photo.width, height: photo.height, radians: 0 }
  }
  const radians = degrees * Math.PI / 180
  const cos = Math.abs(Math.cos(radians))
  const sin = Math.abs(Math.sin(radians))
  const boundWidth = ratio.width * cos + ratio.height * sin
  const boundHeight = ratio.width * sin + ratio.height * cos
  const unit = Math.min(photo.width / boundWidth, photo.height / boundHeight)
  const width = unit * ratio.width
  const height = unit * ratio.height
  const travelX = Math.max(0, photo.width - unit * boundWidth)
  const travelY = Math.max(0, photo.height - unit * boundHeight)
  return {
    x: (photo.width - width) / 2 + (position - 0.5) * travelX,
    y: (photo.height - height) / 2 + (position - 0.5) * travelY,
    width, height, radians, travelX, travelY,
  }
}

export function drawCrop(ctx, photo, rect) {
  const { width, height } = ctx.canvas
  ctx.save()
  ctx.translate(width / 2, height / 2)
  ctx.scale(width / rect.width, height / rect.height)
  ctx.rotate(rect.radians)
  ctx.drawImage(photo, -rect.x - rect.width / 2, -rect.y - rect.height / 2)
  ctx.restore()
}
