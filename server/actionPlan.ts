import { streamText } from 'ai'
import { openai } from '@ai-sdk/openai'
import type { IncomingMessage, ServerResponse } from 'node:http'

import type { ActionPlanRequestBody } from '../src/lib/action-plan-types.ts'

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    req.on('data', (c: Buffer) => {
      chunks.push(c)
    })
    req.on('end', () => {
      resolve(Buffer.concat(chunks).toString('utf8'))
    })
    req.on('error', reject)
  })
}

export async function handleActionPlan(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  const raw = await readBody(req)
  let body: ActionPlanRequestBody
  try {
    body = JSON.parse(raw) as ActionPlanRequestBody
  } catch {
    res.statusCode = 400
    res.setHeader('Content-Type', 'text/plain; charset=utf-8')
    res.end('Invalid JSON body')
    return
  }

  if (!process.env.OPENAI_API_KEY) {
    res.statusCode = 503
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.end(
      JSON.stringify({
        error:
          'OPENAI_API_KEY is not set. Add it to your environment for AI action plans.',
      }),
    )
    return
  }

  const fmt = (n: number | null, suffix = '') =>
    n == null ? 'n/a' : `${n}${suffix}`

  const weeksBlock = body.lastThreeWeeks
    .map(
      (w) =>
        `- ${w.week}: grade ${w.grade}, QC ${fmt(w.qc_pct, '%')}, FRT ${fmt(w.frt_minutes, ' min')}, NC ${fmt(w.nc_mistakes)}`,
    )
    .join('\n')

  const prompt = `You are a support operations coach for Zimran. Create a concise, actionable 3-week style action plan for this agent.

Agent: ${body.agentName} (id: ${body.agentId})

Last 3 weeks (computed grades):
${weeksBlock}

Focus areas / weak metrics summary:
${body.weakSummary}

Official protocol reference (do not contradict these rules; paraphrase for the agent):
${body.protocolExcerpt}

Output:
1. Opening: one sentence on current trajectory.
2. Three sections "Week 1", "Week 2", "Week 3" with 2–4 bullet points each (specific behaviors, measurable where possible).
3. Closing: one sentence on success criteria.

Use plain language, no invented KPI thresholds beyond what is given.`

  const result = streamText({
    model: openai('gpt-4o-mini'),
    system:
      'You help support team leads improve agent performance using only the data and protocol excerpt provided.',
    prompt,
  })

  result.pipeTextStreamToResponse(res)
}
