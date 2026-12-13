import { BUILDINGS, isWall } from '../building/building'
import { distanceTo, type Lesson, type Moment, type Step, selfOf } from './lesson'

const WALKED = 4
const INFO_SECONDS = 5
const GIVE_UP_SECONDS = 12
const BESIDE = [
  { x: 0.6, y: 0 },
  { x: -0.6, y: 0 },
  { x: 0, y: 0.6 },
  { x: 0, y: -0.6 },
]

const killer = ({ truth }: Moment) => truth.find((p) => p.bot && p.role === 'impostor')

const nextTask = ({ view }: Moment) => view.tasks.find((task) => task.station && task.step < task.steps)?.station ?? null

const crewSteps = (): Step[] => {
  let start: { x: number; y: number } | undefined
  let dark = false
  let victim: { id: string; x: number; y: number } | undefined
  let pickedAt = 0
  const refused = new Set<string>()

  const bodyAt = () => victim ?? null

  return [
    {
      id: 'move',
      done: (moment) => {
        const self = selfOf(moment)
        if (!self) return false
        start ??= { x: self.x, y: self.y }
        return distanceTo(self, start) >= WALKED
      },
    },
    {
      id: 'task',
      done: ({ view }) => view.tasks.some((task) => task.step > 0),
      goal: nextTask,
    },
    { id: 'progress', done: ({ elapsed }) => elapsed >= INFO_SECONDS },
    {
      id: 'lights',
      direct: ({ view, truth, stage }) => {
        const saboteur = killer({ view, truth, stage, elapsed: 0 })
        if (saboteur && !view.sabotage && !dark) stage.act(saboteur.id, { kind: 'sabotage', target: 'lights' })
      },
      done: ({ view }) => {
        if (view.sabotage) dark = true
        return dark && !view.sabotage
      },
      goal: ({ view }) => view.sabotage?.stations[0] ?? null,
    },
    {
      id: 'body',
      direct: (moment) => {
        const { view, truth, stage, elapsed } = moment
        const self = selfOf(moment)
        const murderer = killer(moment)
        if (!self || !murderer) return
        if (victim && elapsed - pickedAt > GIVE_UP_SECONDS) {
          refused.add(victim.id)
          victim = undefined
        }
        if (!victim) {
          const crew = truth.filter((p) => p.bot && p.role === 'crewmate' && p.alive && !refused.has(p.id))
          const [farthest] = crew.sort((a, b) => distanceTo(b, self) - distanceTo(a, self))
          if (!farthest) return
          victim = { id: farthest.id, x: farthest.x, y: farthest.y }
          pickedAt = elapsed
        }
        const target = truth.find((p) => p.id === victim!.id)
        if (!target?.alive) return
        victim = { id: target.id, x: target.x, y: target.y }
        // Tries each side in turn, so that a wall on one of them cannot keep the kill from happening.
        const sides = BESIDE.map((side) => ({ x: target.x + side.x, y: target.y + side.y })).filter(
          (spot) => !isWall(BUILDINGS[view.building]!, spot.x, spot.y),
        )
        const spot = sides[Math.floor(elapsed * 2) % Math.max(sides.length, 1)]
        if (!spot) return
        stage.place(murderer.id, spot)
        stage.act(murderer.id, { kind: 'kill' })
      },
      done: ({ view }) => view.actions.report || !!view.meeting,
      goal: bodyAt,
    },
    { id: 'report', done: ({ view }) => !!view.meeting, goal: bodyAt },
    {
      id: 'discuss',
      done: ({ view }) => !!view.meeting && (view.meeting.said.length > 0 || view.meeting.stage !== 'discussion'),
    },
    { id: 'vote', done: ({ view }) => view.meeting?.stage === 'result' || !!view.winner },
  ]
}

export const crewLesson: Lesson = { id: 'crew', role: 'crewmate', steps: crewSteps }
