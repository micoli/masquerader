import type { Meta, StoryObj } from '@storybook/react-vite'

import { SurveyScreen } from './SurveyScreen'
import { SURVEY } from './snapshot.fixture'
import './realLife.css'

const meta = {
  title: 'RealLife/SurveyScreen',
  component: SurveyScreen,
  args: { survey: SURVEY, onAct: () => {}, onClose: () => {} },
} satisfies Meta<typeof SurveyScreen>

export default meta

export const Default: StoryObj<typeof meta> = {}
