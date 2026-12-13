import type { Settings } from '../core/settings'
import type { World } from '../core/world'
import type { Lesson } from './lesson'

export const TUTORIAL_BOTS = 3
export const TUTORIAL_SELF = 'host'

const settingsOf = (lesson: Lesson): Partial<Settings> => ({
  impostors: 1,
  killCooldown: 10,
  taskCount: 3,
  discussionSeconds: lesson.role === 'crewmate' ? 30 : 15,
  votingSeconds: 30,
  confirmEjects: true,
  visualTasks: false,
  communicationsSabotage: false,
  doorsSabotage: false,
})

// The lobby of a lesson: the bots, the rules and the team of the player, ready for the round to start.
export const prepare = (world: World, lesson: Lesson): void => {
  world.configure(settingsOf(lesson))
  for (let bot = 0; bot < TUTORIAL_BOTS; bot++) world.addBot()
  world.forcedRoles.set(TUTORIAL_SELF, lesson.role)
  world.directed = true
}

// The round starts as soon as the player has taken their seat.
export const begin = (world: World): void => {
  if (world.phase === 'lobby' && world.has(TUTORIAL_SELF)) world.start()
}
