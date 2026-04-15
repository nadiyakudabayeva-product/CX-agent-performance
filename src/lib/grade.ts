export type PerformanceGrade = 'A' | 'B' | 'C'

export type KpiRow = {
  agent_id: string
  agent_name: string
  product: string
  seniority: string
  lead_jtl: string
  qa: string
  week: string
  /** Null when the source row has no score yet */
  qc_pct: number | null
  frt_minutes: number | null
  nc_mistakes: number | null
  performance_level: string | null
}

/** Canonical grading per .cursorrules — evaluate A, then B, else C. */
export function computeGrade(row: Pick<KpiRow, 'qc_pct' | 'frt_minutes' | 'nc_mistakes'>): PerformanceGrade {
  const { qc_pct, frt_minutes, nc_mistakes } = row
  if (qc_pct == null || frt_minutes == null || nc_mistakes == null) {
    return 'C'
  }
  if (frt_minutes >= 15 || nc_mistakes >= 5) {
    return 'C'
  }
  if (qc_pct >= 98) {
    return 'A'
  }
  if (qc_pct >= 96 && qc_pct < 98) {
    return 'B'
  }
  return 'C'
}
