"use client"

import { useEffect, useState } from "react"
import { DataTable } from "@/components/data-table"
import type { UnexpectedListenerRecord } from "@/lib/types"
import { getDemoMode } from "@/lib/demo-mode"

export default function ListenersPage() {
  const [data, setData] = useState<UnexpectedListenerRecord[]>([])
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

      const response = await fetch(`/api/reports/listeners?${params}`)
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
      ["Hostname", "Process", "Local Port", "Protocol", "First Seen", "Last Seen"],
      ...data.map((row) => [
        row.hostname,
        row.process_name,
        row.local_port,
        row.protocol,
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
    a.download = `unexpected-listeners-${new Date().toISOString()}.csv`
    a.click()
  }

  const columns = [
    { key: "hostname" as const, label: "Hostname", sortable: true },
    { key: "process_name" as const, label: "Process", sortable: true },
    { key: "local_port" as const, label: "Local Port", sortable: true },
    { key: "protocol" as const, label: "Protocol", sortable: true },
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
        <h1 className="text-3xl font-bold text-foreground">Unexpected Listeners</h1>
        <p className="text-muted-foreground mt-1">Processes listening on unusual ports</p>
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
