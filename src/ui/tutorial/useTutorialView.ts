import { useEffect, useState } from 'react'
import type { TutorialSession } from '../../net/tutorialSession'
import type { TutorialView } from '../../shared/tutorial/tutorial'

const sameView = (a: TutorialView, b: TutorialView) =>
  a.step === b.step && a.complete === b.complete && a.goal?.x === b.goal?.x && a.goal?.y === b.goal?.y

export const useTutorialView = (session: TutorialSession): TutorialView => {
  const [view, setView] = useState(() => session.progress)

  useEffect(
    () =>
      session.subscribe(() => {
        const next = session.progress
        setView((current) => (sameView(current, next) ? current : next))
      }),
    [session],
  )

  return view
}
