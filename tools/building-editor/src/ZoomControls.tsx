import { MAX_ZOOM, MIN_ZOOM } from './view'

interface Props {
  zoom: number
  onZoom: (factor: number) => void
  onFit: () => void
}

export const ZoomControls = ({ zoom, onZoom, onFit }: Props) => (
  <div className="zoom" title="Wheel zooms. Pan with the middle or right button, or hold Space and drag.">
    <button title="Zoom out" disabled={zoom <= MIN_ZOOM} onClick={() => onZoom(1 / 1.25)}>
      −
    </button>
    <span>{Math.round(zoom * 100)}%</span>
    <button title="Zoom in" disabled={zoom >= MAX_ZOOM} onClick={() => onZoom(1.25)}>
      +
    </button>
    <button title="Fit the building in the view" onClick={onFit}>
      Fit
    </button>
  </div>
)
