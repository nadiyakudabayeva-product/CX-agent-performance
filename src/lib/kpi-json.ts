import type { KpiRow } from '@/lib/grade'

export type KpiPayloadResult = {
  rows: KpiRow[]
  /** Canonical week order from file (e.g. W45…W15) for correct sorting */
  weekOrder: string[] | null
}

function toNum(v: unknown): number | null {
  if (v == null || v === '') return null
  const n = typeof v === 'number' ? v : Number(v)
  return Number.isFinite(n) ? n : null
}

function toStr(v: unknown): string {
  if (v == null) return ''
  return String(v).trim()
}

/**
 * Accepts either a raw array of rows or the PIP export shape
 * `{ rows: [...], weeks: [...], ... }`.
 */
export function parseKpiJson(raw: unknown): KpiPayloadResult {
  let rowsRaw: unknown[] = []
  let weekOrder: string[] | null = null

  if (Array.isArray(raw)) {
    rowsRaw = raw
  } else if (raw && typeof raw === 'object') {
    const o = raw as Record<string, unknown>
    const nested =
      o.rows ??
      o.Rows ??
      (o.data && typeof o.data === 'object'
        ? (o.data as Record<string, unknown>).rows
        : undefined)
    if (Array.isArray(nested)) {
      rowsRaw = nested
      const wks = o.weeks ?? o.Weeks
      if (Array.isArray(wks) && wks.every((w) => typeof w === 'string')) {
        weekOrder = wks as string[]
      }
    } else {
      throw new Error(
        'agents_dashboard_flat.json must include a "rows" array (or be a JSON array of rows).',
      )
    }
  } else {
    throw new Error(
      'agents_dashboard_flat.json must be a JSON array of rows, or an object with a "rows" array.',
    )
  }

  const rows: KpiRow[] = rowsRaw.map((r, i) => {
    if (!r || typeof r !== 'object') {
      throw new Error(`Invalid row at index ${i} in KPI data`)
    }
    const o = r as Record<string, unknown>
    return {
      agent_id: toStr(o.agent_id),
      agent_name: toStr(o.agent_name),
      product: toStr(o.product),
      seniority: toStr(o.seniority),
      lead_jtl: toStr(o.lead_jtl),
      qa: toStr(o.qa),
      week: toStr(o.week),
      qc_pct: toNum(o.qc_pct),
      frt_minutes: toNum(o.frt_minutes),
      nc_mistakes: toNum(o.nc_mistakes),
      performance_level:
        o.performance_level == null || o.performance_level === ''
          ? null
          : String(o.performance_level),
    }
  })

  return { rows, weekOrder }
}
