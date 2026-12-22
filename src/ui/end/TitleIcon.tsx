import type { Title } from '../../shared/core/types'

const PATHS: Record<Title, string[]> = {
  worker: ['M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z'],
  detective: ['M10 4a6 6 0 1 0 0 12a6 6 0 1 0 0-12', 'M15 15l5 5'],
  witness: ['M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6'],
  reporter: ['M3 10v4h4l8 4V6L7 10z', 'M18 9a4 4 0 0 1 0 6'],
  survivor: ['M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z'],
  marathon: ['M5 21V4', 'M5 4h12l-2 4 2 4H5'],
  camper: ['M2 20L12 4l10 16z', 'M10 20l2-5 2 5'],
  serialKiller: ['M19 5l-7 7', 'M9 10l5 5', 'M8 16l-4 4', 'M15 4h5v5'],
  sealKeeper: ['M12 3l8 4.5v9L12 21l-8-4.5v-9z', 'M12 8l3 4-3 4-3-4z'],
  oracle: ['M12 3a7 7 0 1 0 0 14a7 7 0 1 0 0-14', 'M7 21h10', 'M9 17l-1 4', 'M15 17l1 4', 'M9 8a4 4 0 0 1 3-2'],
  saboteur: ['M11 9a6 6 0 1 0 0 12a6 6 0 1 0 0-12', 'M15 10l3-3', 'M18 4v3', 'M18 7h3'],
}

export const TitleIcon = ({ title }: { title: Title }) => (
  <svg
    className="title-icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    {PATHS[title].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
)
