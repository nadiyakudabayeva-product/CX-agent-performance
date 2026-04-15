import path from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import type { IncomingMessage, ServerResponse } from 'node:http'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'action-plan-api',
      configureServer(server) {
        server.middlewares.use(
          '/api/action-plan',
          (async (req, res, next) => {
            if (req.method !== 'POST') {
              next()
              return
            }
            try {
              const { handleActionPlan } = await import('./server/actionPlan.ts')
              await handleActionPlan(req as IncomingMessage, res as ServerResponse)
            } catch (err) {
              console.error('[api/action-plan]', err)
              if (!res.headersSent) {
                res.statusCode = 500
                res.setHeader('Content-Type', 'application/json; charset=utf-8')
                res.end(
                  JSON.stringify({
                    error: 'Action plan handler failed. Check server logs.',
                  }),
                )
              }
            }
          }) as (req: IncomingMessage, res: ServerResponse, next: () => void) => void,
        )
      },
    },
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
