import { compareWeeksOrdered } from '@/lib/week'
import { computeGrade, type KpiRow, type PerformanceGrade } from '@/lib/grade'
import { gradeOrder } from '@/lib/gradeStyles'
import { parseKpiJson } from '@/lib/kpi-json'

export { compareWeeks, compareWeeksOrdered } from '@/lib/week'

/**
 * Accepts either a `KpiRow[]` or the raw JSON payload `{ rows: [...], weeks?: [...] }`
 * so callers never hit `.map` on a non-array if something passes the full object.
 */
export function ensureKpiRowsArray(input: unknown): KpiRow[] {
  if (Array.isArray(input)) {
    return input as KpiRow[]
  }
  if (input && typeof input === 'object') {
    try {
      const parsed = parseKpiJson(input)
      const r = parsed.rows
      return Array.isArray(r) ? r : []
    } catch {
      return []
    }
  }
  return []
}

export function groupByAgent(rows: KpiRow[] | unknown): Map<string, KpiRow[]> {
  const list = ensureKpiRowsArray(rows)
  const m = new Map<string, KpiRow[]>()
  for (const r of list) {
    const bucket = m.get(r.agent_id) ?? []
    bucket.push(r)
    m.set(r.agent_id, bucket)
  }
  return m
}

export function latestRowForAgent(
  rows: KpiRow[] | unknown,
  weekOrder: string[] | null,
): KpiRow | undefined {
  const list = ensureKpiRowsArray(rows)
  if (list.length === 0) return undefined
  const sorted = [...list].sort((a, b) =>
    compareWeeksOrdered(weekOrder, a.week, b.week),
  )
  return sorted.at(-1)
}

export function lastNWeeksWithGrades(
  rows: KpiRow[] | unknown,
  n: number,
  weekOrder: string[] | null,
): Array<{ row: KpiRow; grade: PerformanceGrade }> {
  const list = ensureKpiRowsArray(rows)
  const sorted = [...list].sort((a, b) =>
    compareWeeksOrdered(weekOrder, a.week, b.week),
  )
  const slice = sorted.slice(-n)
  return slice.map((row) => ({ row, grade: computeGrade(row) }))
}

export type LeaderboardEntry = {
  agent_id: string
  agent_name: string
  product: string
  lead_jtl: string
  latestWeek: string
  grade: PerformanceGrade
  qc_pct: number | null
  frt_minutes: number | null
  nc_mistakes: number | null
}

export function buildLeaderboard(
  rows: KpiRow[] | unknown,
  filters: { product: string | null; lead_jtl: string | null },
  weekOrder: string[] | null,
): LeaderboardEntry[] {
  const byAgent = groupByAgent(rows)
  const entries: LeaderboardEntry[] = []
  for (const [, agentRows] of byAgent) {
    const latest = latestRowForAgent(agentRows, weekOrder)
    if (!latest) continue
    if (filters.product && latest.product !== filters.product) continue
    if (filters.lead_jtl && latest.lead_jtl !== filters.lead_jtl) continue
    entries.push({
      agent_id: latest.agent_id,
      agent_name: latest.agent_name,
      product: latest.product,
      lead_jtl: latest.lead_jtl,
      latestWeek: latest.week,
      grade: computeGrade(latest),
      qc_pct: latest.qc_pct,
      frt_minutes: latest.frt_minutes,
      nc_mistakes: latest.nc_mistakes,
    })
  }
  entries.sort((a, b) => {
    const aHasQc = a.qc_pct != null
    const bHasQc = b.qc_pct != null
    // No latest-week QC: not ranked — list after everyone with a QC score
    if (aHasQc && !bHasQc) return -1
    if (!aHasQc && bHasQc) return 1
    if (!aHasQc && !bHasQc) {
      return a.agent_name.localeCompare(b.agent_name)
    }
    const g = gradeOrder(a.grade) - gradeOrder(b.grade)
    if (g !== 0) return g
    return a.agent_name.localeCompare(b.agent_name)
  })
  return entries
}

export function distinctProducts(rows: KpiRow[] | unknown): string[] {
  const list = ensureKpiRowsArray(rows)
  if (!Array.isArray(list)) return []
  return [...new Set(list.map((r) => r.product))].sort()
}

export function distinctLeads(rows: KpiRow[] | unknown): string[] {
  const list = ensureKpiRowsArray(rows)
  if (!Array.isArray(list)) return []
  return [...new Set(list.map((r) => r.lead_jtl))].sort()
}

export function rowsForAgent(rows: KpiRow[] | unknown, agentId: string): KpiRow[] {
  const list = ensureKpiRowsArray(rows)
  return list.filter((r) => r.agent_id === agentId)
}

/**
 * Week labels for the last N periods (aligned with profile “last 3 weeks” charts).
 * Uses `weekOrder` from the JSON when present; otherwise derives from data.
 */
export function getTrendWeekLabels(
  rows: KpiRow[] | unknown,
  weekOrder: string[] | null,
  count = 3,
): string[] {
  const list = ensureKpiRowsArray(rows)
  if (weekOrder && weekOrder.length > 0) {
    return weekOrder.slice(-Math.min(count, weekOrder.length))
  }
  const uniq = [...new Set(list.map((r) => r.week))]
  uniq.sort((a, b) => compareWeeksOrdered(weekOrder, a, b))
  return uniq.slice(-Math.min(count, uniq.length))
}

export function weakMetricsSummary(
  weeks: Array<{ row: KpiRow; grade: PerformanceGrade }>,
): string {
  const parts: string[] = []
  for (const { row, grade } of weeks) {
    if (grade === 'C') {
      if (row.qc_pct != null && row.qc_pct < 96) {
        parts.push(`QC ${row.qc_pct}% below B band`)
      }
      if (row.qc_pct == null) {
        parts.push('QC not available for one or more weeks')
      }
      if (row.frt_minutes != null && row.frt_minutes >= 15) {
        parts.push(`FRT ${row.frt_minutes} min (target <15)`)
      }
      if (row.nc_mistakes != null && row.nc_mistakes >= 5) {
        parts.push(`NC mistakes ${row.nc_mistakes} (target <5)`)
      }
    } else if (grade === 'B' && row.qc_pct != null) {
      parts.push(`QC ${row.qc_pct}% in B band (push toward 98%+)`)
    }
  }
  if (parts.length === 0) {
    return 'Performance stable; maintain QA rigor and response-time habits.'
  }
  return [...new Set(parts)].join('; ')
}
