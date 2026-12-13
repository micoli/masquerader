import { beforeEach, describe, expect, it } from 'vitest'
import {
  finishLesson,
  isTutorialHidden,
  loadDoneLessons,
  markLessonDone,
  markTutorialOffered,
  nextLesson,
  setTutorialHidden,
  wasTutorialOffered,
} from './tutorialProgress'

const memory = new Map<string, string>()

beforeEach(() => {
  memory.clear()
  globalThis.localStorage = {
    getItem: (key: string) => memory.get(key) ?? null,
    setItem: (key: string, value: string) => void memory.set(key, value),
  } as Storage
})

describe('the tutorial progress', () => {
  it('keeps the lessons done on the device', () => {
    expect(markLessonDone('crew')).toBe(false)
    expect(loadDoneLessons()).toEqual(['crew'])
  })

  it('tells when both lessons are done, then starts over', () => {
    markLessonDone('impostor')
    expect(markLessonDone('crew')).toBe(true)
    expect(loadDoneLessons()).toEqual([])
  })

  it('does not count the same lesson twice', () => {
    markLessonDone('crew')
    expect(markLessonDone('crew')).toBe(false)
  })

  it('proposes the lesson not done yet', () => {
    expect(nextLesson('crew')).toBe('impostor')
    markLessonDone('impostor')
    expect(nextLesson('crew')).toBeNull()
  })

  it('offers the other lesson after the first one', () => {
    expect(finishLesson('crew')).toEqual({ all: false, next: 'impostor' })
  })

  it('offers nothing after the second lesson, whichever it is', () => {
    finishLesson('impostor')
    expect(finishLesson('crew')).toEqual({ all: true, next: null })
    finishLesson('crew')
    expect(finishLesson('impostor')).toEqual({ all: true, next: null })
  })

  it('hides the tutorial from the home screen until it is shown again', () => {
    expect(isTutorialHidden()).toBe(false)
    setTutorialHidden(true)
    expect(isTutorialHidden()).toBe(true)
    setTutorialHidden(false)
    expect(isTutorialHidden()).toBe(false)
  })

  it('remembers that the tutorial was offered', () => {
    expect(wasTutorialOffered()).toBe(false)
    markTutorialOffered()
    expect(wasTutorialOffered()).toBe(true)
  })

  it('ignores a saved value it cannot read', () => {
    memory.set('tutorialDone', '{bad')
    expect(loadDoneLessons()).toEqual([])
  })
})
