import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Relative asset URLs let the same build work on GitHub Pages (/repo/)
  // and at the root of a Cloudflare Workers hostname (/).
  base: './',
  // Keep readable production output temporarily so runtime errors expose
  // the original source variable instead of a minified name such as "D".
  build: { minify: false, sourcemap: true }
})
