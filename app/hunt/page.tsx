"use client"

import { useState } from "react"
import { Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { getDemoMode } from "@/lib/demo-mode"

interface HuntResult {
  source: string
  hostname: string
  username?: string
  process_name: string
  destination_ip?: string
  destination_port?: number
  last_seen: string
}

export default function HuntPage() {
  const [searchType, setSearchType] = useState("hostname")
  const [searchValue, setSearchValue] = useState("")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [results, setResults] = useState<HuntResult[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)

  const handleSearch = async () => {
    if (!searchValue.trim()) return

    setLoading(true)
    setSearched(true)
    try {
      const response = await fetch("/api/hunt", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          searchType,
          searchValue,
          startDate: startDate || undefined,
          endDate: endDate || undefined,
          demo: getDemoMode(),
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setResults(data.results)
      }
    } catch (error) {
      console.error("[v0] Error executing hunt:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleExport = () => {
    const csv = [
      ["Source", "Hostname", "Username", "Process", "Destination IP", "Port", "Last Seen"],
      ...results.map((row) => [
        row.source,
        row.hostname,
        row.username || "-",
        row.process_name,
        row.destination_ip || "-",
        row.destination_port || "-",
        row.last_seen,
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csv], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `hunt-results-${new Date().toISOString()}.csv`
    a.click()
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Hunt</h1>
        <p className="text-muted-foreground mt-1">Perform ad-hoc security searches across all data sources</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Search Parameters</CardTitle>
          <CardDescription>Search across all security reports for specific indicators</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="search-type">Search Type</Label>
              <Select value={searchType} onValueChange={setSearchType}>
                <SelectTrigger id="search-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="hostname">Hostname</SelectItem>
                  <SelectItem value="username">Username</SelectItem>
                  <SelectItem value="process">Process Name</SelectItem>
                  <SelectItem value="ip">IP Address</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="search-value">Search Value</Label>
              <Input
                id="search-value"
                placeholder="Enter search term..."
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="start-date">Start Date (Optional)</Label>
              <Input
                id="start-date"
                type="datetime-local"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="end-date">End Date (Optional)</Label>
              <Input id="end-date" type="datetime-local" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
          </div>

          <div className="flex gap-2 mt-4">
            <Button onClick={handleSearch} disabled={loading || !searchValue.trim()}>
              <Search className="h-4 w-4 mr-2" />
              {loading ? "Searching..." : "Search"}
            </Button>
            {results.length > 0 && (
              <Button onClick={handleExport} variant="outline">
                Export Results
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {searched && (
        <Card>
          <CardHeader>
            <CardTitle>Search Results</CardTitle>
            <CardDescription>
              {loading ? "Searching..." : `Found ${results.length} result${results.length !== 1 ? "s" : ""}`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center text-muted-foreground py-8">Searching...</div>
            ) : results.length === 0 ? (
              <div className="text-center text-muted-foreground py-8">No results found</div>
            ) : (
              <div className="rounded-lg border border-border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Source</TableHead>
                      <TableHead>Hostname</TableHead>
                      <TableHead>Username</TableHead>
                      <TableHead>Process</TableHead>
                      <TableHead>Destination IP</TableHead>
                      <TableHead>Port</TableHead>
                      <TableHead>Last Seen</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {results.map((result, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          <Badge variant="outline">{result.source}</Badge>
                        </TableCell>
                        <TableCell className="font-mono text-sm">{result.hostname}</TableCell>
                        <TableCell className="font-mono text-sm">{result.username || "-"}</TableCell>
                        <TableCell className="font-mono text-sm">{result.process_name}</TableCell>
                        <TableCell className="font-mono text-sm">{result.destination_ip || "-"}</TableCell>
                        <TableCell>{result.destination_port || "-"}</TableCell>
                        <TableCell>{new Date(result.last_seen).toLocaleString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
