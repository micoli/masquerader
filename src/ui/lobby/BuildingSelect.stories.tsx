import type { Meta, StoryObj } from '@storybook/react-vite'
import { BUILDING_IDS } from '../../shared/building/building'
import { BuildingSelect } from './BuildingSelect'

const meta = {
  title: 'Lobby/BuildingSelect',
  component: BuildingSelect,
  args: { ids: BUILDING_IDS, value: BUILDING_IDS[0], onChange: () => {} },
} satisfies Meta<typeof BuildingSelect>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
