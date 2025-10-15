"use client"

import { useEffect, useState } from "react"
import { DataTable } from "@/components/data-table"
import type { LOLBinRecord } from "@/lib/types"
import { getDemoMode } from "@/lib/demo-mode"

export default function LOLBinsPage() {
  const [data, setData] = useState<LOLBinRecord[]>([])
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

      const response = await fetch(`/api/reports/lolbins?${params}`)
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

  useEffect(() => {
    fetchData()
  }, [pagination.page, pagination.limit, sortBy, sortOrder, search])

  const handleExport = () => {
    const csv = [
      [
        "Hostname",
        "Username",
        "Process",
        "Command Line",
        "Destination IP",
        "Port",
        "Connections",
        "First Seen",
        "Last Seen",
      ],
      ...data.map((row) => [
        row.hostname,
        row.username,
        row.process_name,
        row.command_line,
        row.destination_ip,
        row.destination_port,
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
    a.download = `lolbins-${new Date().toISOString()}.csv`
    a.click()
  }

  const columns = [
    { key: "hostname" as const, label: "Hostname", sortable: true },
    { key: "username" as const, label: "Username", sortable: true },
    { key: "process_name" as const, label: "Process", sortable: true },
    {
      key: "command_line" as const,
      label: "Command Line",
      sortable: false,
      render: (value: string) => (
        <span className="font-mono text-xs max-w-xs truncate block" title={value}>
          {value}
        </span>
      ),
    },
    { key: "destination_ip" as const, label: "Destination IP", sortable: true },
    { key: "destination_port" as const, label: "Port", sortable: true },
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
        <h1 className="text-3xl font-bold text-foreground">LOLBins with Network Activity</h1>
        <p className="text-muted-foreground mt-1">Living-off-the-land binaries with suspicious network connections</p>
      </div>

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
    </div>
  )
}
