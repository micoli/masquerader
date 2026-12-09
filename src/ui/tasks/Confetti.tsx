import { useState, type CSSProperties } from 'react'

const COLORS = ['#f43f5e', '#a78bfa', '#34d399', '#fbbf24', '#38bdf8', '#f472b6']
const PIECES = 44

const piece = (index: number): CSSProperties => {
  const angle = Math.random() * Math.PI * 2
  const spread = 60 + Math.random() * 110
  return {
    '--x': `${Math.cos(angle) * spread}px`,
    '--peak': `${-60 - Math.random() * 110}px`,
    '--fall': `${90 + Math.random() * 90}px`,
    '--spin': `${(Math.random() - 0.5) * 900}deg`,
    width: `${5 + Math.random() * 5}px`,
    height: `${8 + Math.random() * 6}px`,
    background: COLORS[index % COLORS.length],
    borderRadius: index % 3 === 0 ? '50%' : '2px',
    animationDelay: `${Math.random() * 0.12}s`,
  } as CSSProperties
}

export const Confetti = () => {
  const [pieces] = useState(() => Array.from({ length: PIECES }, (_, index) => piece(index)))

  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((style, index) => (
        <i key={index} style={style} />
      ))}
    </div>
  )
}
