import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  // GitHub Pages project site: https://likaraynah.github.io/Budget-TH/
  // Keep `/` in development so `npm run dev` still serves from the root.
  base: mode === 'production' ? '/Budget-TH/' : '/',
}))
