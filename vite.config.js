import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// This page has no service worker, but other projects run on the same
// localhost port (a PWA among them) can leave theirs behind, and it then
// serves their cached index.html in place of this one. The browser checks
// the worker's script on every visit, so in dev those paths answer with a
// worker that empties its caches, unregisters itself and reloads its pages.
const KILL_SW = `
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const key of await caches.keys()) await caches.delete(key)
  await self.registration.unregister()
  for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url)
})()))
`
const noStrayWorker = {
  name: 'no-stray-service-worker',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      if (!/^\/(dev-)?(sw|service-worker)\.js(\?|$)/.test(req.url)) return next()
      res.setHeader('Content-Type', 'application/javascript')
      res.setHeader('Cache-Control', 'no-store')
      res.end(KILL_SW)
    })
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), noStrayWorker],
  define: {
    __BUILD_DATE__: JSON.stringify(new Date().toISOString()),
  },
  base: "/"
})
