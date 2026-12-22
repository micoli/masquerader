const isInGame = (element: Element | null) => Boolean(element?.closest('.fullscreen') && !element.closest('dialog'))

// The iOS keyboard covers the page instead of resizing it: the game shrinks to what stays visible.
export const trackVisibleHeight = () => {
  const viewport = window.visualViewport
  if (!viewport) return
  const update = () => {
    document.documentElement.style.setProperty('--visible-height', `${viewport.height * viewport.scale}px`)
    if (isInGame(document.activeElement)) window.scrollTo(0, 0)
  }
  viewport.addEventListener('resize', update)
  update()
}
