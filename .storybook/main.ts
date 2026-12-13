import { mergeConfig } from 'vite'
import type { StorybookConfig } from '@storybook/react-vite'
import { healthcheck } from '../tools/healthcheck'

const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  stories: ['../src/**/*.stories.tsx'],
  features: { sidebarOnboardingChecklist: false },
  viteFinal: (config) => mergeConfig(config, { plugins: [healthcheck('mq-storybook')] }),
}

export default config
