/**
 * Vercel Serverless: POST /api/action-plan
 * Reuses the same handler as Vite dev middleware (see server/actionPlan.ts).
 */
import type { IncomingMessage, ServerResponse } from 'node:http'

import { handleActionPlan } from '../server/actionPlan.js'

export default async function actionPlan(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  if (req.method !== 'POST') {
    res.statusCode = 405
    res.setHeader('Allow', 'POST')
    res.end('Method Not Allowed')
    return
  }
  await handleActionPlan(req, res)
}
