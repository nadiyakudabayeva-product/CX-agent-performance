import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import type { KpiRow } from '@/lib/grade'
import { computeGrade } from '@/lib/grade'
import { compareWeeksOrdered } from '@/lib/week'
import { gradeHex } from '@/lib/gradeStyles'

type Point = {
  week: string
  qc_pct: number | null
  frt_minutes: number | null
  nc_mistakes: number | null
  grade: 'A' | 'B' | 'C'
}

export function KpiCharts({
  rows,
  weekOrder,
}: {
  rows: KpiRow[]
  weekOrder: string[] | null
}) {
  const sorted = [...rows].sort((a, b) =>
    compareWeeksOrdered(weekOrder, a.week, b.week),
  )
  const data: Point[] = sorted.map((r) => ({
    week: r.week,
    qc_pct: r.qc_pct,
    frt_minutes: r.frt_minutes,
    nc_mistakes: r.nc_mistakes,
    grade: computeGrade(r),
  }))

  if (data.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No weekly rows for charts.</p>
    )
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <ChartBlock
        title="QC %"
        dataKey="qc_pct"
        data={data}
        stroke="#22c55e"
        formatter={(v) => (v == null ? '—' : `${v.toFixed(1)}%`)}
        domain={['auto', 'auto']}
      />
      <ChartBlock
        title="FRT (minutes)"
        dataKey="frt_minutes"
        data={data}
        stroke="#f59e0b"
        formatter={(v) => (v == null ? '—' : `${v.toFixed(0)} min`)}
      />
      <ChartBlock
        title="NC mistakes"
        dataKey="nc_mistakes"
        data={data}
        stroke="#ef4444"
        formatter={(v) => (v == null ? '—' : `${v}`)}
      />
      <div className="lg:col-span-3 rounded-lg border border-border/80 bg-muted/20 p-4">
        <p className="mb-3 text-sm font-medium text-foreground">
          Grade by week (marker color)
        </p>
        <div className="flex flex-wrap gap-3">
          {data.map((d) => (
            <div
              key={d.week}
              className="flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-xs"
            >
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: gradeHex(d.grade) }}
                aria-hidden
              />
              <span className="font-mono text-muted-foreground">{d.week}</span>
              <span className="font-semibold" style={{ color: gradeHex(d.grade) }}>
                {d.grade}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function ChartBlock({
  title,
  dataKey,
  data,
  stroke,
  formatter,
  domain,
}: {
  title: string
  dataKey: keyof Point
  data: Point[]
  stroke: string
  formatter: (v: number | null) => string
  domain?: [string | number, string | number]
}) {
  return (
    <div className="min-h-[220px] rounded-lg border border-border/80 bg-card/50 p-3">
      <h3 className="mb-2 text-sm font-medium text-foreground">{title}</h3>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" />
          <XAxis
            dataKey="week"
            tick={{ fontSize: 10, fill: 'var(--color-muted-foreground)' }}
            interval="preserveStartEnd"
          />
          <YAxis
            domain={domain}
            tick={{ fontSize: 10, fill: 'var(--color-muted-foreground)' }}
            width={40}
          />
          <Tooltip
            formatter={(value) => {
              const n =
                value === null || value === undefined
                  ? null
                  : typeof value === 'number'
                    ? value
                    : Number(value)
              const display =
                n != null && Number.isFinite(n)
                  ? formatter(n)
                  : formatter(null)
              return [display, title]
            }}
            labelFormatter={(label) => `Week ${label}`}
            contentStyle={{
              background: 'var(--color-card)',
              border: '1px solid var(--color-border)',
              borderRadius: '8px',
            }}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey={dataKey as string}
            stroke={stroke}
            strokeWidth={2}
            dot={{ r: 3 }}
            name={title}
            connectNulls
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
