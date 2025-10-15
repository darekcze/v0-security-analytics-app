"use client"

import { useEffect, useState } from "react"
import { AlertTriangle, Database, Network, Activity } from "lucide-react"
import { KPICard } from "@/components/kpi-card"
import type { KPIData } from "@/lib/types"
import { getDemoMode } from "@/lib/demo-mode"

export default function DashboardPage() {
  const [kpis, setKpis] = useState<KPIData>({
    uncommonEgress: 0,
    lolbinsWithNetwork: 0,
    unexpectedListeners: 0,
    lateralMovement: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchKPIs() {
      try {
        const demoMode = getDemoMode()
        const response = await fetch(`/api/dashboard/kpis?demo=${demoMode}`)
        if (response.ok) {
          const data = await response.json()
          setKpis(data)
        }
      } catch (error) {
        console.error("[v0] Error fetching KPIs:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchKPIs()
  }, [])

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Security Dashboard</h1>
          <p className="text-muted-foreground mt-1">Real-time security monitoring and threat detection</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KPICard
          title="Uncommon External Egress"
          value={loading ? 0 : kpis.uncommonEgress}
          icon={Network}
          description="Unusual outbound connections"
          href="/reports/uncommon-egress"
        />
        <KPICard
          title="LOLBins with Network Activity"
          value={loading ? 0 : kpis.lolbinsWithNetwork}
          icon={AlertTriangle}
          description="Living-off-the-land binaries"
          href="/reports/lolbins"
        />
        <KPICard
          title="Unexpected Listeners"
          value={loading ? 0 : kpis.unexpectedListeners}
          icon={Database}
          description="Unusual listening ports"
          href="/reports/listeners"
        />
        <KPICard
          title="Lateral Movement"
          value={loading ? 0 : kpis.lateralMovement}
          icon={Activity}
          description="Potential lateral movement"
          href="/reports/lateral-map"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-lg border border-border bg-card p-6">
          <h3 className="text-lg font-semibold text-card-foreground mb-4">Recent Alerts</h3>
          <p className="text-sm text-muted-foreground">
            Select a report from the sidebar to view detailed security events
          </p>
        </div>
        <div className="rounded-lg border border-border bg-card p-6">
          <h3 className="text-lg font-semibold text-card-foreground mb-4">Quick Actions</h3>
          <p className="text-sm text-muted-foreground">Use the Hunt page to perform ad-hoc security searches</p>
        </div>
      </div>
    </div>
  )
}
