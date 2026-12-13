import type { StatKey } from './stats'

const PATHS: Record<StatKey, string[]> = {
  survival: ['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18', 'M12 7v5l3 2'],
  distance: ['M3 19l5-5 4 3 5-7 4 3', 'M17 10h3v3'],
  meetings: ['M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z', 'M10 20a2 2 0 0 0 4 0'],
  score: ['M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z'],
  tasks: ['M4 12l5 5L20 6'],
  rightVotes: ['M4 11h16v9H4z', 'M8 7l3 3 5-6'],
  votes: ['M4 11h16v9H4z', 'M9 11V4h6v7'],
  kills: ['M20 4l-9 9', 'M8 11l5 5', 'M10.5 13.5L4 20'],
  sabotages: ['M12 3c3 4 6 6 6 10a6 6 0 0 1-12 0c0-3 2-5 3-7 1 2 2 3 3 3z'],
  vents: ['M4 6h16v12H4z', 'M4 10h16', 'M4 14h16'],
  falseAlibis: ['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18', 'M9 9l6 6', 'M15 9l-6 6'],
  rightContradictions: ['M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z', 'M9 10l2 2 4-4'],
}

export const StatIcon = ({ stat }: { stat: StatKey }) => (
  <svg
    className="stat-icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    {PATHS[stat].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
)
