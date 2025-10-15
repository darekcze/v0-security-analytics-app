import { type NextRequest, NextResponse } from "next/server"
import { executeQuery } from "@/lib/db"
import type { LateralMapRecord } from "@/lib/types"
import { mockLateralGraphData } from "@/lib/mockup-data"

interface GraphNode {
  id: string
  label: string
  type: "source" | "destination"
  ip: string
}

interface GraphEdge {
  source: string
  target: string
  label: string
  weight: number
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const demoMode = searchParams.get("demo") === "true"

    if (demoMode) {
      return NextResponse.json(mockLateralGraphData)
    }

    const data = await executeQuery<LateralMapRecord>("SELECT * FROM vw_lateral_map ORDER BY connection_count DESC")

    const nodes = new Map<string, GraphNode>()
    const edges: GraphEdge[] = []

    data.forEach((record) => {
      const sourceId = record.source_hostname
      const targetId = record.destination_hostname

      if (!nodes.has(sourceId)) {
        nodes.set(sourceId, {
          id: sourceId,
          label: sourceId,
          type: "source",
          ip: record.destination_ip,
        })
      }

      if (!nodes.has(targetId)) {
        nodes.set(targetId, {
          id: targetId,
          label: targetId,
          type: "destination",
          ip: record.destination_ip,
        })
      }

      edges.push({
        source: sourceId,
        target: targetId,
        label: `${record.process_name} (${record.connection_count})`,
        weight: record.connection_count,
      })
    })

    return NextResponse.json({
      nodes: Array.from(nodes.values()),
      edges,
    })
  } catch (error) {
    console.error("[v0] Error fetching lateral map graph:", error)
    return NextResponse.json({ error: "Failed to fetch graph data" }, { status: 500 })
  }
}
