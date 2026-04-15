import * as React from 'react'

import type { KpiRow } from '@/lib/grade'
import { parseKpiJson } from '@/lib/kpi-json'
import type { ProtocolsNormalized } from '@/lib/protocols'

export type DataState = {
  kpiRows: KpiRow[]
  /** Canonical week order from `agents_dashboard_flat.json` when provided */
  weekOrder: string[] | null
  protocols: ProtocolsNormalized
  loading: boolean
  error: string | null
}

const DataContext = React.createContext<DataState | null>(null)

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<DataState>({
    kpiRows: [],
    weekOrder: null,
    protocols: {},
    loading: true,
    error: null,
  })

  React.useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const [kpiRes, protoRes] = await Promise.all([
          fetch('/agents_dashboard_flat.json'),
          fetch('/protocols_normalized.json'),
        ])
        if (!kpiRes.ok) throw new Error('Failed to load agents_dashboard_flat.json')
        if (!protoRes.ok) throw new Error('Failed to load protocols_normalized.json')
        const kpiRaw: unknown = await kpiRes.json()
        const parsed = parseKpiJson(kpiRaw)
        const kpiRows = Array.isArray(parsed.rows) ? parsed.rows : []
        const weekOrder = parsed.weekOrder
        const protocols = (await protoRes.json()) as ProtocolsNormalized
        if (!cancelled) {
          setState({
            kpiRows,
            weekOrder,
            protocols,
            loading: false,
            error: null,
          })
        }
      } catch (e) {
        if (!cancelled) {
          setState((s) => ({
            ...s,
            loading: false,
            error: e instanceof Error ? e.message : 'Failed to load data',
          }))
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <DataContext.Provider value={state}>{children}</DataContext.Provider>
  )
}

export function useData(): DataState {
  const ctx = React.useContext(DataContext)
  if (!ctx) {
    throw new Error('useData must be used within DataProvider')
  }
  return ctx
}
