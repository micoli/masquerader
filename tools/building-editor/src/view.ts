export interface View {
  zoom: number
  x: number
  y: number
}

export interface Size {
  width: number
  height: number
}

export const MIN_ZOOM = 0.15
export const MAX_ZOOM = 4

const clamp = (zoom: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom))

// The view once zoomed by a factor, the point of the map under (px, py) staying where it is.
export const zoomedAt = (view: View, factor: number, px: number, py: number): View => {
  const zoom = clamp(view.zoom * factor)
  const ratio = zoom / view.zoom
  return { zoom, x: px - (px - view.x) * ratio, y: py - (py - view.y) * ratio }
}

export const pannedBy = (view: View, dx: number, dy: number): View => ({ ...view, x: view.x + dx, y: view.y + dy })

// The view that shows a whole building, centred.
export const fitted = (map: Size, area: Size, margin = 16): View => {
  const zoom = clamp(Math.min((area.width - margin * 2) / map.width, (area.height - margin * 2) / map.height, 1.5))
  return { zoom, x: (area.width - map.width * zoom) / 2, y: (area.height - map.height * zoom) / 2 }
}

// A pixel of the canvas as a point of the map, in cells.
export const mapPoint = (view: View, px: number, py: number, cell: number) => ({
  x: (px - view.x) / (view.zoom * cell),
  y: (py - view.y) / (view.zoom * cell),
})
