import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// La compilación sale en un único dist/index.html, con fuentes y scripts dentro:
// se abre con doble clic desde un USB, sin servidor ni conexión.
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  build: { assetsInlineLimit: 100_000_000, chunkSizeWarningLimit: 4000 },
})
