import { describe, expect, it } from 'vitest'
import { World } from '../core/world'
import { crewLesson } from './crewLesson'
import { impostorLesson } from './impostorLesson'
import type { Lesson } from './lesson'
import { begin, prepare, TUTORIAL_SELF } from './setup'
import { Tutorial } from './tutorial'
import { worldStage } from './worldStage'

const DT = 0.1

const open = (lesson: Lesson) => {
  const world = new World()
  prepare(world, lesson)
  world.add(TUTORIAL_SELF, 'Me', false)
  begin(world)
  const tutorial = new Tutorial(lesson, worldStage(world))
  const run = (seconds: number) => {
    for (let time = 0; time < seconds; time += DT) {
      tutorial.tick(DT)
      world.step(DT)
    }
  }
  return { world, tutorial, run }
}

describe('a lesson', () => {
  it('puts the player in the team of the lesson against bots', () => {
    const crew = open(crewLesson)
    const impostor = open(impostorLesson)
    expect(crew.world.inspect().find((p) => p.id === TUTORIAL_SELF)?.role).toBe('crewmate')
    expect(impostor.world.inspect().find((p) => p.id === TUTORIAL_SELF)?.role).toBe('impostor')
    expect(crew.world.inspect()).toHaveLength(4)
    expect(crew.world.inspect().filter((p) => p.role === 'impostor')).toHaveLength(1)
  })

  it('waits for the player to act', () => {
    const { tutorial, run } = open(crewLesson)
    run(30)
    expect(tutorial.view().step).toBe('move')
    expect(tutorial.complete).toBe(false)
  })

  it('keeps impostor bots from striking on their own', () => {
    const { world, run } = open(crewLesson)
    run(120)
    expect(world.inspect().filter((p) => !p.alive)).toHaveLength(0)
  })

  it('does not let the bots finish the round by doing their tasks', () => {
    const { world, run } = open(impostorLesson)
    run(300)
    expect(world.phase).toBe('playing')
  })

  it('moves on when the player walks, then does a task', () => {
    const { world, tutorial, run } = open(crewLesson)
    run(0.5)
    const self = world.inspect().find((p) => p.id === TUTORIAL_SELF)!
    world.place(TUTORIAL_SELF, { x: self.x + 6, y: self.y })
    run(1)
    expect(tutorial.view().step).toBe('task')
    expect(tutorial.view().goal).not.toBeNull()
  })
})

const play = (lesson: Lesson, behave: (step: string, game: ReturnType<typeof open>) => void, limit = 900) => {
  const game = open(lesson)
  const seen: string[] = []
  for (let time = 0; time < limit && !game.tutorial.complete; time += 0.5) {
    const { step } = game.tutorial.view()
    if (step && seen.at(-1) !== step) seen.push(step)
    if (step) behave(step, game)
    game.run(0.5)
  }
  return { ...game, seen }
}

// A bot may report the body at once, so a step can go by between two samples: the order is what counts.
const inOrder = (seen: string[], expected: string[]) => {
  const positions = seen.map((step) => expected.indexOf(step))
  return positions.every((position, index) => position >= 0 && (index === 0 || position > positions[index - 1]!))
}

const act = (game: ReturnType<typeof open>, action: Parameters<World['act']>[1]) => game.world.act(TUTORIAL_SELF, action)

describe('the crew lesson', () => {
  it('goes from the first step to the vote', () => {
    const { tutorial, seen } = play(crewLesson, (step, game) => {
      const view = game.tutorial.view()
      const self = game.world.inspect().find((p) => p.id === TUTORIAL_SELF)!
      const snapshot = game.world.snapshotFor(TUTORIAL_SELF)
      if (step === 'move') game.world.place(TUTORIAL_SELF, { x: self.x + 6, y: self.y })
      if (step === 'task' && view.goal) {
        game.world.place(TUTORIAL_SELF, view.goal)
        act(game, { kind: 'completeTask', id: snapshot.tasks.find((t) => t.step === 0)!.id })
      }
      if (step === 'lights' && view.goal) {
        game.world.place(TUTORIAL_SELF, view.goal)
        act(game, { kind: 'repair' })
      }
      if (step === 'body' && view.goal) game.world.place(TUTORIAL_SELF, view.goal)
      if (step === 'report') act(game, { kind: 'report' })
      if (step === 'discuss') act(game, { kind: 'chat', text: 'hello' })
      if (step === 'vote') act(game, { kind: 'vote', target: null })
    })
    expect(inOrder(seen, ['move', 'task', 'progress', 'lights', 'body', 'report', 'discuss', 'vote'])).toBe(true)
    expect(seen.at(-1)).toBe('vote')
    expect(tutorial.complete).toBe(true)
  })
})

describe('the impostor lesson', () => {
  it('goes from the first step to the meeting', () => {
    const { tutorial, seen } = play(impostorLesson, (step, game) => {
      const view = game.tutorial.view()
      if (step === 'vent' && view.goal) {
        game.world.place(TUTORIAL_SELF, view.goal)
        act(game, { kind: 'vent' })
      }
      if (step === 'sabotage') act(game, { kind: 'sabotage', target: 'lights' })
      if (step === 'kill' && view.goal) {
        game.world.place(TUTORIAL_SELF, { x: view.goal.x + 0.5, y: view.goal.y })
        act(game, { kind: 'kill' })
      }
    })
    expect(inOrder(seen, ['alone', 'vent', 'sabotage', 'kill', 'cover', 'meeting'])).toBe(true)
    expect(seen.at(-1)).toBe('meeting')
    expect(tutorial.complete).toBe(true)
  })
})
