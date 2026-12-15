import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ command, mode }) => {
  if (command === 'build') {
    const env = loadEnv(mode, process.cwd(), 'VITE_')
    if (!env.VITE_YOUTUBE_API?.trim()) {
      throw new Error('Set VITE_YOUTUBE_API in .env.local or the build environment before building.')
    }
  }

  return {
    plugins: [react()],
    server: { port: 3000 },
    test: { environment: 'jsdom' },
  }
})
