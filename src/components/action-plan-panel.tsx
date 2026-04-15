import { useState } from 'react'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import type { ActionPlanRequestBody } from '@/lib/action-plan-types'

export function ActionPlanPanel({ payload }: { payload: ActionPlanRequestBody }) {
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function generate() {
    setLoading(true)
    setError(null)
    setText('')
    try {
      const res = await fetch('/api/action-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!res.ok) {
        const raw = await res.text()
        let msg = res.statusText
        try {
          const j = JSON.parse(raw) as { error?: string }
          if (j.error) msg = j.error
          else if (raw) msg = raw
        } catch {
          if (raw) msg = raw
        }
        throw new Error(msg)
      }
      const reader = res.body?.getReader()
      if (!reader) {
        throw new Error('No response body')
      }
      const decoder = new TextDecoder()
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        setText((t) => t + decoder.decode(value, { stream: true }))
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Request failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>AI action plan</CardTitle>
        <CardDescription>
          Generated from the last three weeks of grades, weak metrics, and your
          protocol file. Requires{' '}
          <code className="rounded bg-muted px-1 py-0.5 text-xs">OPENAI_API_KEY</code>{' '}
          on the server.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button type="button" onClick={() => void generate()} disabled={loading}>
          {loading ? 'Generating…' : 'Generate action plan'}
        </Button>
        {error && (
          <p className="rounded-md border border-grade-c/40 bg-grade-c/10 p-3 text-sm text-grade-c">
            {error}
          </p>
        )}
        {text ? (
          <pre className="whitespace-pre-wrap rounded-lg border border-border bg-muted/30 p-4 text-sm leading-relaxed text-foreground">
            {text}
          </pre>
        ) : (
          !loading &&
          !error && (
            <p className="text-sm text-muted-foreground">
              Click generate to stream a personalized plan.
            </p>
          )
        )}
      </CardContent>
    </Card>
  )
}
