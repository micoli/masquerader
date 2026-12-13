import { execSync } from 'node:child_process'
import mdx from '@mdx-js/rollup'
import basicSsl from '@vitejs/plugin-basic-ssl'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { healthcheck } from './tools/healthcheck'

const commit = () => {
  try {
    return execSync('git rev-parse --short=12 HEAD').toString().trim()
  } catch {
    return 'unknown'
  }
}

// Browsers only allow peer connections over HTTPS, hence the self-signed certificate on the local network.
export default defineConfig(({ mode }) => ({
  plugins: [
    { enforce: 'pre', ...mdx() },
    react({ include: /\.(mdx|tsx?)$/ }),
    mode === 'lan' && basicSsl(),
    healthcheck(mode === 'lan' ? 'mq-lan' : 'masquerader-dev'),
  ],
  define: { __RELEASE_NAME__: JSON.stringify(mode === 'production' ? commit() : `${commit()}-dev`) },
  build: { sourcemap: 'hidden' },
  test: { server: { deps: { inline: ['@micoli/p2p-game'] } } },
}))
