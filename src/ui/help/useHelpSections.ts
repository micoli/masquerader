import { type RefObject, useEffect, useRef, useState } from 'react'

const MARGIN = 24
const USER_SCROLLS = ['wheel', 'touchstart', 'keydown'] as const

export const useHelpSections = (article: RefObject<HTMLElement | null>, page: unknown) => {
  const [sections, setSections] = useState<HTMLHeadingElement[]>([])
  const [active, setActive] = useState(0)
  const target = useRef<number | undefined>(undefined)

  useEffect(() => {
    const root = article.current
    if (!root) return
    const headings = Array.from(root.querySelectorAll('h2'))
    setSections(headings)
    setActive(0)
    root.scrollTop = 0
    const follow = () => {
      const reached = Math.max(
        0,
        headings.findLastIndex((heading) => heading.offsetTop <= root.scrollTop + MARGIN),
      )
      const bottom = root.scrollTop + root.clientHeight >= root.scrollHeight - 1
      const chosen = target.current
      if (chosen !== undefined) {
        if (bottom || reached >= chosen) target.current = undefined
        setActive(chosen)
        return
      }
      // The last sections may never reach the top: at the bottom, a section chosen before stays active.
      setActive((current) => (bottom && current > reached ? current : reached))
    }
    const release = () => (target.current = undefined)
    root.addEventListener('scroll', follow, { passive: true })
    USER_SCROLLS.forEach((type) => root.addEventListener(type, release, { passive: true }))
    return () => {
      root.removeEventListener('scroll', follow)
      USER_SCROLLS.forEach((type) => root.removeEventListener(type, release))
    }
  }, [article, page])

  const show = (index: number) => {
    target.current = index
    setActive(index)
    sections[index]?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return { sections, active, show }
}
