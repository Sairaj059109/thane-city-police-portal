import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/thane-city-police-portal/',
  // Keep readable production output temporarily so runtime errors expose
  // the original source variable instead of a minified name such as "D".
  build: { minify: false, sourcemap: true }
})
