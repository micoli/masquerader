import type { Meta, StoryObj } from '@storybook/react-vite'

import { SurveySection } from './SurveySection'
import { realSnapshot } from './snapshot.fixture'
import './realLife.css'

const meta = {
  title: 'RealLife/SurveySection',
  component: SurveySection,
  args: { snapshot: realSnapshot(), onNameSurveyor: () => {}, onSurvey: () => {} },
} satisfies Meta<typeof SurveySection>

export default meta

export const Default: StoryObj<typeof meta> = {}
