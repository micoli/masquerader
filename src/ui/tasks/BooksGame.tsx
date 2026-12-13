import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { useI18n } from '../../i18n/language'
import { BOOK_COUNT, isSorted, randomShelf, swap } from './books'
import { TaskLayout } from './TaskLayout'
import './BooksGame.css'

const SPINES = ['#9c2630', '#2f6b4a', '#2f4f8f', '#c99b45', '#6e442a', '#62646e']

const SWAP_MS = 320
const LIFT = '-1.2rem'

export const BooksGame = ({ validated, onDone }: { validated: boolean; onDone: () => void }) => {
  const { t } = useI18n()
  const [shelf, setShelf] = useState(randomShelf)
  const [picked, setPicked] = useState<number | null>(null)
  const elements = useRef(new Map<number, HTMLButtonElement>())
  const lefts = useRef(new Map<number, number>())

  // Each book glides from where it stood to its new place, with a small hop.
  useLayoutEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    elements.current.forEach((element, height) => {
      const left = element.offsetLeft
      const before = lefts.current.get(height)
      lefts.current.set(height, left)
      if (still || before === undefined || before === left) return
      const shift = before - left
      element.animate(
        [{ translate: `${shift}px 0` }, { translate: `${shift / 2}px ${LIFT}`, offset: 0.5 }, { translate: '0 0' }],
        { duration: SWAP_MS, easing: 'ease-in-out' },
      )
    })
  }, [shelf])

  const pick = (index: number) => {
    if (validated) return
    if (picked === null) return setPicked(index)
    if (picked === index) return setPicked(null)
    const next = swap(shelf, picked, index)
    setShelf(next)
    setPicked(null)
    if (isSorted(next)) onDone()
  }

  return (
    <TaskLayout hint={t.booksHint} status={validated && <span className="recorded">✓ {t.booksDone}</span>}>
      <div className="bookshelf manor-panel">
        <div className={validated ? 'books cheering' : 'books'}>
          {shelf.map((height, index) => (
            <button
              key={height}
              ref={(element) => {
                if (element) elements.current.set(height, element)
                else elements.current.delete(height)
              }}
              className={picked === index ? 'book picked' : 'book'}
              style={{ '--size': height / BOOK_COUNT, '--spine': SPINES[height - 1], '--delay': `${index * 100}ms` } as CSSProperties}
              aria-pressed={picked === index}
              aria-label={`${t.booksBook} ${height}`}
              onClick={() => pick(index)}
            />
          ))}
        </div>
        <div className="plank" />
      </div>
    </TaskLayout>
  )
}
