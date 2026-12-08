import * as THREE from 'three'

const FONT = 'bold 40px Georgia, serif'
const TEXTURE_HEIGHT = 56
const PADDING = 14
const WORLD_HEIGHT = 0.36

export const createNameTag = (name: string): THREE.Sprite => {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')!
  context.font = FONT
  canvas.width = Math.ceil(context.measureText(name).width) + PADDING * 2
  canvas.height = TEXTURE_HEIGHT
  context.fillStyle = 'rgba(11, 7, 20, 0.7)'
  context.roundRect(0, 0, canvas.width, canvas.height, 12)
  context.fill()
  // Resizing the canvas reset the font.
  context.font = FONT
  context.fillStyle = '#f3ead8'
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText(name, canvas.width / 2, canvas.height / 2)
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthTest: false }))
  tag.scale.set((WORLD_HEIGHT * canvas.width) / canvas.height, WORLD_HEIGHT, 1)
  return tag
}

export const disposeNameTag = ({ material }: THREE.Sprite): void => {
  material.map?.dispose()
  material.dispose()
}
