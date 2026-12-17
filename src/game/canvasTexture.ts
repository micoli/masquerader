import * as THREE from 'three'

export const canvasTexture = (size: number, pattern: (ctx: CanvasRenderingContext2D) => void): THREE.Texture => {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  pattern(canvas.getContext('2d')!)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}
