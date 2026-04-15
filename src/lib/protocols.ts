/** Shape of protocols_normalized.json — flexible for real file. */
export type ProtocolsNormalized = {
  grading_summary?: string
  action_protocol?: Array<{
    week_label?: string
    phase?: string
    grade_focus?: string
    actions?: string[]
    notes?: string
  }>
  protocol_weeks?: Array<{
    week?: number | string
    title?: string
    steps?: string[]
  }>
  rules?: unknown
  [key: string]: unknown
}

export function protocolExcerptForPrompt(data: ProtocolsNormalized): string {
  const bits: string[] = []
  if (typeof data.grading_summary === 'string') {
    bits.push(`Grading summary: ${data.grading_summary}`)
  }
  if (Array.isArray(data.action_protocol)) {
    for (const block of data.action_protocol) {
      const title = block.phase ?? block.week_label ?? 'Phase'
      const focus = block.grade_focus ? ` (focus: ${block.grade_focus})` : ''
      const actions = Array.isArray(block.actions)
        ? block.actions.map((a) => `  - ${a}`).join('\n')
        : ''
      bits.push(`${title}${focus}\n${actions}`)
    }
  }
  if (Array.isArray(data.protocol_weeks)) {
    for (const w of data.protocol_weeks) {
      const label = w.title ?? `Week ${String(w.week ?? '')}`
      const steps = Array.isArray(w.steps)
        ? w.steps.map((s) => `  - ${s}`).join('\n')
        : ''
      bits.push(`${label}\n${steps}`)
    }
  }
  if (bits.length === 0) {
    return JSON.stringify(data).slice(0, 8000)
  }
  return bits.join('\n\n')
}

export function protocolSectionsForUi(data: ProtocolsNormalized): Array<{
  title: string
  items: string[]
}> {
  const sections: Array<{ title: string; items: string[] }> = []
  if (Array.isArray(data.action_protocol)) {
    for (const block of data.action_protocol) {
      const title =
        [block.phase, block.week_label].filter(Boolean).join(' — ') ||
        'Protocol block'
      sections.push({
        title,
        items: Array.isArray(block.actions) ? block.actions : [],
      })
    }
  }
  if (sections.length === 0 && Array.isArray(data.protocol_weeks)) {
    for (const w of data.protocol_weeks) {
      sections.push({
        title: w.title ?? `Week ${String(w.week ?? '')}`,
        items: Array.isArray(w.steps) ? w.steps : [],
      })
    }
  }
  return sections
}
