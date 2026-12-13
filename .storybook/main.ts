import { mergeConfig } from 'vite'
import type { StorybookConfig } from '@storybook/react-vite'
import { healthcheck } from '../tools/healthcheck'

const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  stories: ['../src/**/*.stories.tsx'],
  features: { sidebarOnboardingChecklist: false },
  // The game's own vite config already carries a healthcheck, which would answer first.
  viteFinal: (config) =>
    mergeConfig(
      { ...config, plugins: config.plugins?.flat(Infinity).filter((plugin) => !(plugin && 'name' in plugin && plugin.name === 'healthcheck')) },
      { plugins: [healthcheck('mq-storybook')] },
    ),
}

export default config
