"use client"

import { useEffect, useState } from "react"
import { DataTable } from "@/components/data-table"
import { LateralGraph } from "@/components/lateral-graph"
import type { LateralMapRecord } from "@/lib/types"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { getDemoMode } from "@/lib/demo-mode"

interface GraphNode {
  id: string
  label: string
  type: "source" | "destination"
}

interface GraphEdge {
  source: string
  target: string
  label: string
  weight: number
}

export default function LateralMapPage() {
  const [data, setData] = useState<LateralMapRecord[]>([])
  const [graphData, setGraphData] = useState<{ nodes: GraphNode[]; edges: GraphEdge[] }>({ nodes: [], edges: [] })
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 50,
    total: 0,
    totalPages: 0,
  })
  const [loading, setLoading] = useState(true)
  const [sortBy, setSortBy] = useState("last_seen")
  const [sortOrder, setSortOrder] = useState<"ASC" | "DESC">("DESC")
  const [search, setSearch] = useState("")

  const fetchData = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: String(pagination.page),
        limit: String(pagination.limit),
        sortBy,
        sortOrder,
        search,
        demo: String(getDemoMode()),
      })

      const response = await fetch(`/api/reports/lateral-map?${params}`)
      if (response.ok) {
        const result = await response.json()
        setData(result.data)
        setPagination(result.pagination)
      }
    } catch (error) {
      console.error("[v0] Error fetching data:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchGraphData = async () => {
    try {
      const params = new URLSearchParams({
        demo: String(getDemoMode()),
      })
      const response = await fetch(`/api/reports/lateral-map/graph?${params}`)
      if (response.ok) {
        const result = await response.json()
        setGraphData(result)
      }
    } catch (error) {
      console.error("[v0] Error fetching graph data:", error)
    }
  }

  useEffect(() => {
    fetchData()
    fetchGraphData()
  }, [pagination.page, pagination.limit, sortBy, sortOrder, search])

  const handleExport = () => {
    const csv = [
      [
        "Source Hostname",
        "Source Username",
        "Destination Hostname",
        "Destination IP",
        "Process",
        "Connections",
        "First Seen",
        "Last Seen",
      ],
      ...data.map((row) => [
        row.source_hostname,
        row.source_username,
        row.destination_hostname,
        row.destination_ip,
        row.process_name,
        row.connection_count,
        row.first_seen,
        row.last_seen,
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csv], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `lateral-map-${new Date().toISOString()}.csv`
    a.click()
  }

  const columns = [
    { key: "source_hostname" as const, label: "Source Host", sortable: true },
    { key: "source_username" as const, label: "Username", sortable: true },
    { key: "destination_hostname" as const, label: "Destination Host", sortable: true },
    { key: "destination_ip" as const, label: "Destination IP", sortable: true },
    { key: "process_name" as const, label: "Process", sortable: true },
    { key: "connection_count" as const, label: "Connections", sortable: true },
    {
      key: "first_seen" as const,
      label: "First Seen",
      sortable: true,
      render: (value: string) => new Date(value).toLocaleString(),
    },
    {
      key: "last_seen" as const,
      label: "Last Seen",
      sortable: true,
      render: (value: string) => new Date(value).toLocaleString(),
    },
  ]

  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Lateral Movement Map</h1>
        <p className="text-muted-foreground mt-1">Potential lateral movement between hosts</p>
      </div>

      <Tabs defaultValue="graph" className="w-full">
        <TabsList>
          <TabsTrigger value="graph">Graph View</TabsTrigger>
          <TabsTrigger value="table">Table View</TabsTrigger>
        </TabsList>
        <TabsContent value="graph" className="mt-6">
          <LateralGraph nodes={graphData.nodes} edges={graphData.edges} />
        </TabsContent>
        <TabsContent value="table" className="mt-6">
          <DataTable
            columns={columns}
            data={data}
            pagination={pagination}
            onPageChange={(page) => setPagination({ ...pagination, page })}
            onLimitChange={(limit) => setPagination({ ...pagination, limit, page: 1 })}
            onSort={(column, order) => {
              setSortBy(String(column))
              setSortOrder(order)
            }}
            onSearch={setSearch}
            onExport={handleExport}
            loading={loading}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
