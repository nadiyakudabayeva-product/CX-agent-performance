export type ActionPlanRequestBody = {
  agentName: string
  agentId: string
  lastThreeWeeks: Array<{
    week: string
    qc_pct: number | null
    frt_minutes: number | null
    nc_mistakes: number | null
    grade: 'A' | 'B' | 'C'
  }>
  weakSummary: string
  protocolExcerpt: string
}
