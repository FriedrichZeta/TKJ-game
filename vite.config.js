import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// The build is one self-contained index.html, so it opens straight from a
// phone's storage with no server and no network.
export default defineConfig({
  plugins: [react(), tailwindcss(), viteSingleFile()],
  test: { environment: 'jsdom', setupFiles: './tests/setup.js' },
})
