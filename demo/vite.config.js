import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '..')
const png = (f) => `data:image/png;base64,${readFileSync(resolve(root, 'public', f)).toString('base64')}`
const swap = {
  [resolve(root, 'src/lib/push.js')]: resolve(here, 'fake/push.js'),
  [resolve(root, 'src/lib/firebase.js')]: resolve(here, 'fake/app.js'),
}

/** Tukar modul Firebase kepada tiruan, benamkan logo, dan hasilkan satu fail HTML. */
const demo = {
  name: 'demo',
  enforce: 'pre',
  async resolveId(source, importer, options) {
    if (source === 'firebase/firestore') return resolve(here, 'fake/firestore.js')
    if (source === 'firebase/auth') return resolve(here, 'fake/auth.js')
    if (['html2canvas', 'dompurify', 'canvg'].includes(source)) return resolve(here, 'fake/empty.js')
    const r = await this.resolve(source, importer, { ...options, skipSelf: true })
    return r && swap[r.id] ? swap[r.id] : null
  },
  transform(code, id) {
    if (!id.startsWith(resolve(root, 'src')) || !/\.jsx?$/.test(id)) return null
    return code
      .replaceAll("await imageData('./logo.png')", JSON.stringify(png('logo.png')))
      .replaceAll('"./logo.png"', `"${png('logo.png')}"`)
      .replaceAll('"./logo-mark.png"', `"${png('logo-mark.png')}"`)
  },
}
const singleFile = {
  name: 'single-file',
  enforce: 'post',
  generateBundle(_, bundle) {
    const html = bundle['index.html']
    for (const [name, f] of Object.entries(bundle)) {
      if (name === 'index.html') continue
      if (f.type === 'chunk') {
        const code = f.code.replaceAll('</script', '<\\/script')
          .replace(/__VITE_PRELOAD__\w*/g, 'void 0') // tiada fail berasingan untuk dipramuat
        html.source = html.source.replace(/<script type="module"[^>]*src="[^"]*"[^>]*><\/script>/, '')
          .replace('</body>', () => `<script type="module">${code}</script></body>`)
      } else if (name.endsWith('.css')) {
        html.source = html.source.replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${f.source}</style>`)
      }
      delete bundle[name]
    }
  },
}

export default defineConfig({
  root: here,
  base: './',
  publicDir: false,
  plugins: [demo, react(), singleFile],
  build: {
    outDir: resolve(root, 'dist-demo'), emptyOutDir: true, assetsInlineLimit: 1e8, cssCodeSplit: false, modulePreload: false,
    rolldownOptions: { output: { codeSplitting: false } },
  },
})
