import { Link, useParams } from 'react-router'
import { useMemo } from 'react'

import { ActionPlanPanel } from '@/components/action-plan-panel'
import { GradeBadge } from '@/components/grade-badge'
import { KpiCharts } from '@/components/kpi-charts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useData } from '@/contexts/data-context'
import {
  lastNWeeksWithGrades,
  latestRowForAgent,
  rowsForAgent,
  weakMetricsSummary,
} from '@/lib/data'
import { computeGrade } from '@/lib/grade'
import { gradeRowTintClass } from '@/lib/gradeStyles'
import {
  protocolExcerptForPrompt,
  protocolSectionsForUi,
} from '@/lib/protocols'
import { ZimranMascotInline } from '@/components/zimran-mascot'
import { cn } from '@/lib/utils'

export default function AgentProfilePage() {
  const { agentId: rawId } = useParams()
  const agentId = rawId ? decodeURIComponent(rawId) : ''
  const { kpiRows, weekOrder, protocols, loading, error } = useData()

  const agentRows = useMemo(
    () => (agentId ? rowsForAgent(kpiRows, agentId) : []),
    [kpiRows, agentId],
  )

  const latest = useMemo(
    () => latestRowForAgent(agentRows, weekOrder),
    [agentRows, weekOrder],
  )

  const last3 = useMemo(
    () => lastNWeeksWithGrades(agentRows, 3, weekOrder),
    [agentRows, weekOrder],
  )

  const latestGrade = latest ? computeGrade(latest) : 'C'

  const actionPayload = useMemo(() => {
    if (!latest) return null
    return {
      agentName: latest.agent_name,
      agentId: latest.agent_id,
      lastThreeWeeks: last3.map(({ row, grade }) => ({
        week: row.week,
        qc_pct: row.qc_pct,
        frt_minutes: row.frt_minutes,
        nc_mistakes: row.nc_mistakes,
        grade,
      })),
      weakSummary: weakMetricsSummary(last3),
      protocolExcerpt: protocolExcerptForPrompt(protocols),
    }
  }, [latest, last3, protocols])

  const protocolSections = useMemo(
    () => protocolSectionsForUi(protocols),
    [protocols],
  )

  if (loading) {
    return <p className="text-muted-foreground">Loading…</p>
  }
  if (error) {
    return (
      <p className="text-destructive" role="alert">
        {error}
      </p>
    )
  }

  if (!agentId || !latest) {
    return (
      <div className="space-y-4">
        <p className="text-muted-foreground">Agent not found.</p>
        <Link to="/" className="text-primary underline-offset-4 hover:underline">
          Back to dashboard
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <Link
          to="/"
          className="text-sm text-primary underline-offset-4 hover:underline"
        >
          ← Dashboard
        </Link>
      </div>

      <div
        className={cn(
          'rounded-xl border border-border bg-card p-6 text-left shadow',
          gradeRowTintClass(latestGrade),
        )}
      >
        <div className="flex flex-wrap items-center gap-3">
          <ZimranMascotInline size={40} className="opacity-95" />
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">
            {latest.agent_name}
          </h2>
          <GradeBadge grade={latestGrade} />
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          {latest.product} · {latest.seniority} · Lead: {latest.lead_jtl}
        </p>
        <p className="mt-1 font-mono text-xs text-muted-foreground">
          Latest week: {latest.week}
        </p>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="action">AI action plan</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Weekly KPI trends</CardTitle>
              <CardDescription>
                QC (green), FRT (amber), NC mistakes (red). Markers show computed
                grade per week.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <KpiCharts rows={agentRows} weekOrder={weekOrder} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Last 3 weeks — grades</CardTitle>
              <CardDescription>Computed from KPI rules in .cursorrules</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3">
                {last3.map(({ row, grade }) => (
                  <div
                    key={row.week}
                    className="flex items-center gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2"
                  >
                    <span className="font-mono text-xs text-muted-foreground">
                      {row.week}
                    </span>
                    <GradeBadge grade={grade} />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Protocol actions</CardTitle>
              <CardDescription>From protocols_normalized.json</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {protocolSections.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No protocol sections parsed. Check JSON shape.
                </p>
              ) : (
                protocolSections.map((section) => (
                  <div key={section.title}>
                    <h3 className="mb-2 font-medium text-foreground">
                      {section.title}
                    </h3>
                    <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
                      {section.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="action">
          {actionPayload ? (
            <ActionPlanPanel payload={actionPayload} />
          ) : (
            <p className="text-muted-foreground">No data for action plan.</p>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
