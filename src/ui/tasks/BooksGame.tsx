import { useState, type CSSProperties } from 'react'
import { useI18n } from '../../i18n/language'
import { BOOK_COUNT, isSorted, randomShelf, swap } from './books'
import { TaskLayout } from './TaskLayout'
import './BooksGame.css'

const SPINES = ['#9c2630', '#2f6b4a', '#2f4f8f', '#c99b45', '#6e442a', '#62646e']

export const BooksGame = ({ validated, onDone }: { validated: boolean; onDone: () => void }) => {
  const { t } = useI18n()
  const [shelf, setShelf] = useState(randomShelf)
  const [picked, setPicked] = useState<number | null>(null)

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
        <div className="books">
          {shelf.map((height, index) => (
            <button
              key={height}
              className={picked === index ? 'book picked' : 'book'}
              style={{ '--size': height / BOOK_COUNT, '--spine': SPINES[height - 1] } as CSSProperties}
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
