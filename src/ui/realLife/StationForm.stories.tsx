import type { Meta, StoryObj } from '@storybook/react-vite'
import { STATION_IDS } from '../../shared/realLife/codes'
import { StationForm } from './StationForm'
import { SURVEY } from './snapshot.fixture'
import './realLife.css'

const meta = {
  title: 'RealLife/StationForm',
  component: StationForm,
  args: { station: STATION_IDS[4]!, survey: SURVEY, lastRoom: 'Kitchen', onSave: () => {}, onDelete: () => {}, onCancel: () => {} },
} satisfies Meta<typeof StationForm>

export default meta

export const Default: StoryObj<typeof meta> = {}
