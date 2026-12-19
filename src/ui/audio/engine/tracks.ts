import type { Universe } from '../../../shared/building/buildingSchema'

export interface Track {
  title: string
  artist: string
  url: string
}

const MUSIC_WORLD = 'https://soundcloud.com/pixelflush/sets/music-world'

export const TRACKS: Record<Universe, Track> = {
  'science-fiction': {
    title: 'Interstellar Fast Worlds',
    artist: 'Oliver Siimon',
    url: 'https://soundcloud.com/pixelflush/oliver-siimon-music-interstellar-fast-worlds?in=pixelflush/sets/music-world',
  },
  historical: {
    title: 'Golem Lands',
    artist: 'Pixelflush',
    url: 'https://soundcloud.com/pixelflush/golem-lands?in=pixelflush/sets/music-world',
  },
  horror: {
    title: 'We Were Here',
    artist: 'Pixelflush',
    url: 'https://soundcloud.com/pixelflush/we-were-here?in=pixelflush/sets/music-world',
  },
}

export const MUSIC_SET = { title: 'Music World', artist: 'Pixelflush', url: MUSIC_WORLD }
