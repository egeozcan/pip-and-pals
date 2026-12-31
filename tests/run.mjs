import { preview } from 'vite'

// Use the production asset list, including any game pieces that only turn
// up in later rounds. A port of zero asks the OS for a free local port.
const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } })
try {
  process.env.BASE_URL = server.resolvedUrls.local[0]
  await import('./shell.mjs')
  await import('./ux-polish.mjs')
  await import('./turkish.mjs')
  await import('./stickers.mjs')
  await import('./acorn.mjs')
  await import('./bloom.mjs')
  await import('./cedar.mjs')
  await import('./dune.mjs')
  await import('./ember.mjs')
  await import('./fjord.mjs')
  await import('./grove.mjs')
  await import('./harbor.mjs')
} finally {
  await server.close()
}
