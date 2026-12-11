import type { Meta, StoryObj } from '@storybook/react-vite'
import { MeetingScenario, type Scenario } from '../stories/MeetingScenario'

const meta = { title: 'Meeting/MeetingPanel' } satisfies Meta

export default meta

type Story = StoryObj<{ scenario: Scenario }>

const scenarioStory = (scenario: Scenario): Story => ({
  render: () => <MeetingScenario key={scenario} scenario={scenario} />,
})

export const Discussion = scenarioStory('discussion')
export const Voting = scenarioStory('voting')
export const Result = scenarioStory('result')
export const Ghost = scenarioStory('ghost')
