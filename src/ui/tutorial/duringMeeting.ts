import type { TutorialView } from '../../shared/tutorial/tutorial'

const MEETING_STEPS = ['discuss', 'vote', 'meeting']

// The meeting panel fills the screen: the instruction then makes room for it at the bottom.
export const duringMeeting = ({ step }: TutorialView) => !!step && MEETING_STEPS.includes(step)
