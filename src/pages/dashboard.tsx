import { Search } from 'lucide-react'
import { Link } from 'react-router'
import { useMemo, useState } from 'react'

import { GradeBadge } from '@/components/grade-badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useData } from '@/contexts/data-context'
import {
  buildLeaderboard,
  distinctLeads,
  distinctProducts,
  getTrendWeekLabels,
  rowsForAgent,
} from '@/lib/data'
import type { KpiRow } from '@/lib/grade'
import { ZimranMascotInline } from '@/components/zimran-mascot'
import { gradeRowTintClass } from '@/lib/gradeStyles'
import { cn } from '@/lib/utils'

function fmtCell(n: number | null, digits = 1): string {
  if (n == null) return '—'
  return n.toFixed(digits)
}

function WeeklyTrendCell({ row }: { row: KpiRow | undefined }) {
  if (!row) {
    return <span className="text-muted-foreground">—</span>
  }
  return (
    <div className="flex flex-col gap-0.5 text-xs leading-tight">
      <div className="text-grade-a tabular-nums" title="QC %">
        QC {fmtCell(row.qc_pct, 1)}
        {row.qc_pct != null ? '%' : ''}
      </div>
      <div className="text-grade-b tabular-nums" title="FRT (minutes)">
        FRT {fmtCell(row.frt_minutes, 2)}
      </div>
      <div className="text-grade-c tabular-nums" title="NC mistakes">
        NC{' '}
        {row.nc_mistakes == null
          ? '—'
          : Number.isInteger(row.nc_mistakes)
            ? String(row.nc_mistakes)
            : row.nc_mistakes.toFixed(1)}
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { kpiRows, weekOrder, loading, error } = useData()
  const [product, setProduct] = useState<string>('')
  const [lead, setLead] = useState<string>('')
  const [searchQuery, setSearchQuery] = useState<string>('')

  const products = useMemo(() => distinctProducts(kpiRows), [kpiRows])
  const leads = useMemo(() => distinctLeads(kpiRows), [kpiRows])

  const leaderboard = useMemo(
    () =>
      buildLeaderboard(
        kpiRows,
        {
          product: product || null,
          lead_jtl: lead || null,
        },
        weekOrder,
      ),
    [kpiRows, product, lead, weekOrder],
  )

  const filteredLeaderboard = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return leaderboard
    return leaderboard.filter((entry) => {
      const name = entry.agent_name.toLowerCase()
      const id = entry.agent_id.toLowerCase()
      return name.includes(q) || id.includes(q)
    })
  }, [leaderboard, searchQuery])

  /** Rank numbers only for agents with a QC % on the latest week; unranked rows at end */
  const leaderboardWithRank = useMemo(() => {
    let n = 0
    return filteredLeaderboard.map((row) => ({
      row,
      rank: row.qc_pct != null ? ++n : null,
    }))
  }, [filteredLeaderboard])

  const trendWeeks = useMemo(
    () => getTrendWeekLabels(kpiRows, weekOrder, 3),
    [kpiRows, weekOrder],
  )

  const leaderboardWithTrend = useMemo(() => {
    return leaderboardWithRank.map(({ row, rank }) => {
      const agentRows = rowsForAgent(kpiRows, row.agent_id)
      const trendRows = trendWeeks.map((w) =>
        agentRows.find((r) => r.week === w),
      )
      return { row, rank, trendRows }
    })
  }, [leaderboardWithRank, kpiRows, trendWeeks])

  if (loading) {
    return (
      <p className="text-muted-foreground">Loading dashboard data…</p>
    )
  }
  if (error) {
    return (
      <p className="text-destructive" role="alert">
        {error}
      </p>
    )
  }

  return (
    <>
      <Card className="mb-6 border-border/80">
        <CardHeader>
          <CardTitle>Leaderboard</CardTitle>
          <CardDescription>
            Ranked by latest week grade (A best) when QC % is available. Agents
            with no QC score for the latest week are unranked and listed at the
            end. Top three ranks (with QC) highlighted in gold. Weekly trend
            columns show QC, FRT, and NC for each of the last three weeks. Use
            search to filter by agent name or ID.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-end gap-4">
          <label className="flex min-w-[200px] flex-1 flex-col gap-1 text-sm sm:min-w-[240px]">
            <span className="text-muted-foreground">Search</span>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Name or agent ID…"
                autoComplete="off"
                className="h-10 w-full rounded-md border border-border bg-card py-2 pl-9 pr-3 text-foreground placeholder:text-muted-foreground ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="Search agents by name or ID"
              />
            </div>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-muted-foreground">Product</span>
            <select
              className="rounded-md border border-border bg-card px-3 py-2 text-foreground ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              value={product}
              onChange={(e) => setProduct(e.target.value)}
            >
              <option value="">All products</option>
              {products.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-muted-foreground">Lead (JTL)</span>
            <select
              className="rounded-md border border-border bg-card px-3 py-2 text-foreground ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              value={lead}
              onChange={(e) => setLead(e.target.value)}
            >
              <option value="">All leads</option>
              {leads.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </label>
        </CardContent>
      </Card>

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[1100px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="p-3 font-medium">Rank</th>
              <th className="p-3 font-medium">Agent</th>
              <th className="p-3 font-medium">Product</th>
              <th className="p-3 font-medium">Lead</th>
              <th className="p-3 font-medium">Latest week</th>
              <th className="p-3 font-medium">Grade</th>
              <th className="p-3 font-medium">QC %</th>
              <th className="p-3 font-medium">FRT (min)</th>
              {trendWeeks.map((w) => (
                <th
                  key={w}
                  className="border-l border-border/80 p-3 text-left font-medium"
                >
                  <div className="whitespace-nowrap font-mono text-xs">{w}</div>
                  <div className="mt-1 text-[10px] font-normal uppercase tracking-wide text-muted-foreground">
                    QC · FRT · NC
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {leaderboardWithTrend.map(({ row, rank, trendRows }) => {
              const top3 = rank != null && rank <= 3
              return (
                <tr
                  key={row.agent_id}
                  className={cn(
                    'border-b border-border/80 transition-colors',
                    gradeRowTintClass(row.grade),
                    top3 &&
                      'bg-top3-gold/15 ring-1 ring-inset ring-top3-gold-border',
                  )}
                >
                  <td className="p-3 font-medium">
                    {rank == null ? (
                      <span className="text-muted-foreground" title="No QC score for latest week">
                        —
                      </span>
                    ) : top3 ? (
                      <span className="inline-flex items-center gap-1 text-top3-gold">
                        <span aria-hidden>★</span>
                        {rank}
                      </span>
                    ) : (
                      rank
                    )}
                  </td>
                  <td className="p-3">
                    <Link
                      to={`/agents/${encodeURIComponent(row.agent_id)}`}
                      className="inline-flex items-center gap-2 font-medium text-primary underline-offset-4 hover:underline"
                    >
                      <ZimranMascotInline size={26} className="opacity-95" />
                      <span>{row.agent_name}</span>
                    </Link>
                  </td>
                  <td className="p-3 text-muted-foreground">{row.product}</td>
                  <td className="p-3 text-muted-foreground">{row.lead_jtl}</td>
                  <td className="p-3 font-mono text-xs text-muted-foreground">
                    {row.latestWeek}
                  </td>
                  <td className="p-3">
                    <GradeBadge grade={row.grade} />
                  </td>
                  <td className="p-3">{fmtCell(row.qc_pct, 1)}</td>
                  <td className="p-3 font-mono tabular-nums">
                    {fmtCell(row.frt_minutes, 2)}
                  </td>
                  {trendRows.map((tr, i) => (
                    <td
                      key={trendWeeks[i] ?? i}
                      className="border-l border-border/60 p-2 align-top"
                    >
                      <WeeklyTrendCell row={tr} />
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
        {filteredLeaderboard.length === 0 && (
          <p className="p-6 text-center text-muted-foreground">
            {leaderboard.length === 0
              ? 'No agents match the filters.'
              : 'No agents match your search. Try a different name or ID.'}
          </p>
        )}
      </div>
    </>
  )
}
