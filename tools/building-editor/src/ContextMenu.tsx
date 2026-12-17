import { useEffect, useRef } from 'react'

interface Props {
  x: number
  y: number
  onDuplicate: () => void
  onDelete: () => void
  onClose: () => void
}

export const ContextMenu = ({ x, y, onDuplicate, onDelete, onClose }: Props) => {
  const menu = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const press = (event: PointerEvent) => {
      if (!menu.current?.contains(event.target as Node)) onClose()
    }
    window.addEventListener('pointerdown', press, true)
    window.addEventListener('wheel', onClose, true)
    window.addEventListener('keydown', onClose)
    return () => {
      window.removeEventListener('pointerdown', press, true)
      window.removeEventListener('wheel', onClose, true)
      window.removeEventListener('keydown', onClose)
    }
  }, [onClose])

  const run = (action: () => void) => () => {
    action()
    onClose()
  }

  return (
    <div ref={menu} className="context-menu" role="menu" style={{ left: x, top: y }} onContextMenu={(event) => event.preventDefault()}>
      <button type="button" role="menuitem" onClick={run(onDuplicate)}>
        Duplicate
      </button>
      <button type="button" role="menuitem" onClick={run(onDelete)}>
        Delete
      </button>
    </div>
  )
}
