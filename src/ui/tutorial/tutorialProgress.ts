import { LESSONS, type LessonId } from '../../shared/tutorial/lesson'

const DONE_KEY = 'tutorialDone'
const OFFERED_KEY = 'tutorialOffered'

export const loadDoneLessons = (): LessonId[] => {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(DONE_KEY) ?? '[]')
    if (!Array.isArray(saved)) return []
    return LESSONS.filter((lesson) => saved.includes(lesson))
  } catch {
    return []
  }
}

// True when this lesson completes the pair: both are then forgotten, so the next pair counts again.
export const markLessonDone = (lesson: LessonId): boolean => {
  const done = new Set([...loadDoneLessons(), lesson])
  const both = LESSONS.every((each) => done.has(each))
  localStorage.setItem(DONE_KEY, JSON.stringify(both ? [] : [...done]))
  return both
}

const HIDDEN_KEY = 'tutorialHidden'

export const isTutorialHidden = (): boolean => localStorage.getItem(HIDDEN_KEY) === 'true'

export const setTutorialHidden = (hidden: boolean) => localStorage.setItem(HIDDEN_KEY, String(hidden))

export const wasTutorialOffered = (): boolean => localStorage.getItem(OFFERED_KEY) === 'true'

export const markTutorialOffered = () => localStorage.setItem(OFFERED_KEY, 'true')

// The lesson to play after this one: the first one not done yet.
export const nextLesson = (current: LessonId): LessonId | null => {
  const done = loadDoneLessons()
  return LESSONS.find((lesson) => lesson !== current && !done.includes(lesson)) ?? null
}

// Records a finished lesson. Once both are done there is nothing left to play next, whatever the order.
export const finishLesson = (lesson: LessonId): { all: boolean; next: LessonId | null } => {
  const all = markLessonDone(lesson)
  return { all, next: all ? null : nextLesson(lesson) }
}
