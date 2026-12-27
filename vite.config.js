import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' membolehkan binaan sama berjalan di GitHub Pages (/nama-repo/) atau Firebase Hosting (/).
export default defineConfig({ base: './', plugins: [react()] })
