import type { Meta, StoryObj } from '@storybook/react-vite'
import { TutorialOffer } from './TutorialOffer'

const meta = {
  title: 'Tutorial/TutorialOffer',
  component: TutorialOffer,
  args: { onStart: () => undefined, onLater: () => undefined },
} satisfies Meta<typeof TutorialOffer>

export default meta

export const Default: StoryObj<typeof meta> = {}
