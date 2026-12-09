import './VenetianMask.css'

export interface MaskLook {
  color: string
  trim: string
  ornament: 'gem' | 'feather' | 'none'
}

const FACE =
  'M4 15 C10 4 25 5 32 11 C39 5 54 4 60 15 C61 27 49 35 39 31 C36 30 33 27 32 24 C31 27 28 30 25 31 C15 35 3 27 4 15 Z'

export const VenetianMask = ({ color, trim, ornament }: MaskLook) => (
  <svg className="venetian-mask" viewBox="0 0 64 40" aria-hidden="true">
    {ornament === 'feather' && <path d="M50 10 C54 0 62 -2 63 2 C60 3 56 7 53 12 Z" fill={trim} />}
    <path d={FACE} fill={color} stroke={trim} strokeWidth="2" />
    <ellipse cx="20" cy="17" rx="6.5" ry="4" fill="#120b14" stroke={trim} strokeWidth="1.2" />
    <ellipse cx="44" cy="17" rx="6.5" ry="4" fill="#120b14" stroke={trim} strokeWidth="1.2" />
    {ornament === 'gem' && <circle cx="32" cy="12" r="3" fill={trim} />}
  </svg>
)
