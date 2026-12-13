import { BUILDINGS } from '../building/building'
import { distanceTo, type Lesson, type Moment, type Step, selfOf } from './lesson'

const INFO_SECONDS = 6
const COVER_RANGE = 4
const COVER_SECONDS = 3
// The lesson moves on by itself when no guest ever comes by.
const COVER_GIVE_UP_SECONDS = 40

const crewAround = (moment: Moment) => {
  const self = selfOf(moment)
  if (!self) return []
  const seen = new Set(moment.view.players.map((p) => p.id))
  return moment.truth
    .filter((p) => p.role === 'crewmate' && p.alive && seen.has(p.id))
    .sort((a, b) => distanceTo(a, self) - distanceTo(b, self))
}

const impostorSteps = (): Step[] => {
  let entered = false
  let marked = false
  let near = 0
  let body: { x: number; y: number } | undefined

  return [
    { id: 'alone', done: ({ elapsed }) => elapsed >= INFO_SECONDS },
    {
      id: 'vent',
      done: ({ view }) => {
        if (view.vent?.inside) entered = true
        return entered && !view.vent?.inside
      },
      goal: (moment) => {
        const self = selfOf(moment)
        if (!self) return null
        return [...BUILDINGS[moment.view.building]!.vents].sort((a, b) => distanceTo(a, self) - distanceTo(b, self))[0] ?? null
      },
    },
    {
      id: 'sabotage',
      done: ({ view }) => {
        if (view.sabotage?.kind === 'lights') marked = true
        return marked
      },
    },
    {
      id: 'kill',
      done: (moment) => {
        const dead = moment.truth.find((p) => p.role === 'crewmate' && !p.alive)
        if (dead) body = { x: dead.x, y: dead.y }
        return !!dead
      },
      goal: (moment) => crewAround(moment)[0] ?? null,
    },
    {
      id: 'cover',
      done: (moment, dt) => {
        if (moment.view.meeting || moment.elapsed >= COVER_GIVE_UP_SECONDS) return true
        const self = selfOf(moment)
        const [closest] = crewAround(moment)
        near = self && closest && distanceTo(self, closest) <= COVER_RANGE ? near + dt : 0
        return near >= COVER_SECONDS
      },
      goal: (moment) => crewAround(moment)[0] ?? null,
    },
    {
      id: 'meeting',
      direct: ({ view, truth, stage }) => {
        const bots = truth.filter((p) => p.bot && p.alive && p.role === 'crewmate')
        if (view.meeting) {
          if (view.meeting.stage !== 'voting') return
          bots.forEach((bot) => stage.act(bot.id, { kind: 'vote', target: null }))
          return
        }
        const [reporter] = bots
        if (!reporter || !body) return
        stage.place(reporter.id, { x: body.x + 0.5, y: body.y })
        stage.act(reporter.id, { kind: 'report' })
      },
      done: ({ view }) => view.meeting?.stage === 'result' || !!view.winner,
    },
  ]
}

export const impostorLesson: Lesson = { id: 'impostor', role: 'impostor', steps: impostorSteps }
