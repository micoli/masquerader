import type { Command } from './robot'

const ARROWS: Record<Command, string> = {
  forward: 'M12 20V5M6 11l6-6 6 6',
  left: 'M18 20v-8a5 5 0 0 0-5-5H6M10 3L5 7l5 4',
  right: 'M6 20v-8a5 5 0 0 1 5-5h7M14 3l5 4-5 4',
}

export const RobotCommand = ({ command }: { command: Command }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.4}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={ARROWS[command]} />
  </svg>
)
