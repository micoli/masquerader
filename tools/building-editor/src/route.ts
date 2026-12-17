export const idInPath = () => decodeURIComponent(window.location.pathname.slice(1))

export const showInPath = (id: string, mode: 'push' | 'replace') => {
  if (idInPath() === id) return
  const url = `/${encodeURIComponent(id)}`
  if (mode === 'push') window.history.pushState(null, '', url)
  else window.history.replaceState(null, '', url)
}
