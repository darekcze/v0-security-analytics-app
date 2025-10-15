import { NextResponse } from "next/server"
import { executeQuery } from "@/lib/db"
import type { KPIData } from "@/lib/types"
import { mockKPIs } from "@/lib/mockup-data"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const demoMode = searchParams.get("demo") === "true"

    if (demoMode) {
      return NextResponse.json(mockKPIs)
    }

    // Query for uncommon external egress count
    const uncommonEgressResult = await executeQuery<{ count: number }>(
      "SELECT COUNT(*) as count FROM vw_uncommon_external_egress",
    )

    // Query for LOLBins with network activity count
    const lolbinsResult = await executeQuery<{ count: number }>("SELECT COUNT(*) as count FROM vw_lolbins_with_network")

    // Query for unexpected listeners count
    const listenersResult = await executeQuery<{ count: number }>(
      "SELECT COUNT(*) as count FROM vw_unexpected_listeners",
    )

    // Query for lateral movement count
    const lateralResult = await executeQuery<{ count: number }>("SELECT COUNT(*) as count FROM vw_lateral_map")

    const kpis: KPIData = {
      uncommonEgress: uncommonEgressResult[0]?.count || 0,
      lolbinsWithNetwork: lolbinsResult[0]?.count || 0,
      unexpectedListeners: listenersResult[0]?.count || 0,
      lateralMovement: lateralResult[0]?.count || 0,
    }

    return NextResponse.json(kpis)
  } catch (error) {
    console.error("[v0] Error fetching KPIs:", error)
    return NextResponse.json({ error: "Failed to fetch KPI data" }, { status: 500 })
  }
}
