import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync, readdirSync } from 'node:fs'
import { icons } from '@iconify-json/fluent-emoji'
import { stageHints } from './src/stageHints.ts'

// Serve just the requested illustrations in development. Ship a small subset
// of the collection as separate, cacheable images in a static build.
function picture(name: string) {
  const icon = icons.icons[name]
  if (!icon?.body) throw new Error('Unknown illustration ' + name)
  const { width = icons.width, height = icons.height, body } = icon
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">${body}</svg>`
}

function illustrations(): Plugin {
  return {
    name: 'game-illustrations',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const name = request.url?.match(/^\/pieces\/([\w-]+)\.svg$/)?.[1]
        if (!name) return next()
        response.setHeader('Content-Type', 'image/svg+xml')
        response.end(picture(name))
      })
    },
    generateBundle() {
      const names = new Set(Object.values(stageHints).flatMap(([, action, result]) => [action, result]))
      for (const dir of readdirSync('src/games', { withFileTypes: true })) {
        if (!dir.isDirectory()) continue
        const art = JSON.parse(readFileSync(`src/games/${dir.name}/art.json`, 'utf8'))
        for (const name of art) names.add(name)
      }
      for (const name of names) {
        this.emitFile({ type: 'asset', fileName: 'pieces/' + name + '.svg', source: picture(name) })
      }
    },
  }
}

export default defineConfig({ base: './', plugins: [react(), illustrations()] })
