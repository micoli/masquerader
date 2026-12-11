import { loadHudAlign, saveHudAlign, type HudAlign } from './storage'

const show = (align: HudAlign) => {
  document.documentElement.dataset.hud = align
}

export const initHudAlign = () => show(loadHudAlign())

export const setHudAlign = (align: HudAlign) => {
  saveHudAlign(align)
  show(align)
}
