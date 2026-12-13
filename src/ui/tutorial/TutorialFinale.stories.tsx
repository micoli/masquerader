import type { Meta, StoryObj } from '@storybook/react-vite'
import { TutorialFinale } from './TutorialFinale'

const meta = { title: 'Tutorial/TutorialFinale', component: TutorialFinale, args: { onHome: () => undefined } } satisfies Meta<
  typeof TutorialFinale
>

export default meta

export const Default: StoryObj<typeof meta> = {}
