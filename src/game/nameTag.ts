import * as THREE from 'three'

const FONT = "600 40px ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif"
const TEXTURE_HEIGHT = 56
const PADDING = 6
const OUTLINE_WIDTH = 4
export const NAME_WORLD_HEIGHT = 0.36

export const createNameTag = (name: string, color: string): THREE.Sprite => {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')!
  context.font = FONT
  canvas.width = Math.ceil(context.measureText(name).width) + PADDING * 2
  canvas.height = TEXTURE_HEIGHT
  // Resizing the canvas reset the font.
  context.font = FONT
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.lineJoin = 'round'
  context.lineWidth = OUTLINE_WIDTH
  context.strokeStyle = '#000'
  context.strokeText(name, canvas.width / 2, canvas.height / 2)
  context.fillStyle = color
  context.fillText(name, canvas.width / 2, canvas.height / 2)
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthTest: false }))
  tag.scale.set((NAME_WORLD_HEIGHT * canvas.width) / canvas.height, NAME_WORLD_HEIGHT, 1)
  return tag
}

export const disposeNameTag = ({ material }: THREE.Sprite): void => {
  material.map?.dispose()
  material.dispose()
}
