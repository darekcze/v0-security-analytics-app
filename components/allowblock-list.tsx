"use client"

import { useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import type { AllowBlockListEntry } from "@/lib/types"

interface AllowBlockListProps {
  entries: AllowBlockListEntry[]
  onRefresh: () => void
}

export function AllowBlockList({ entries, onRefresh }: AllowBlockListProps) {
  const [showAddForm, setShowAddForm] = useState(false)
  const [listType, setListType] = useState<"allow" | "block">("allow")
  const [entryType, setEntryType] = useState<"hostname" | "ip" | "process" | "username">("hostname")
  const [value, setValue] = useState("")
  const [reason, setReason] = useState("")
  const [createdBy, setCreatedBy] = useState("")
  const [loading, setLoading] = useState(false)

  const handleAdd = async () => {
    if (!value.trim() || !createdBy.trim()) return

    setLoading(true)
    try {
      const response = await fetch("/api/settings/allowblock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          list_type: listType,
          entry_type: entryType,
          value,
          reason,
          created_by: createdBy,
        }),
      })

      if (response.ok) {
        setValue("")
        setReason("")
        setShowAddForm(false)
        onRefresh()
      }
    } catch (error) {
      console.error("[v0] Error adding entry:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this entry?")) return

    try {
      const response = await fetch(`/api/settings/allowblock?id=${id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        onRefresh()
      }
    } catch (error) {
      console.error("[v0] Error deleting entry:", error)
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Allow/Block Lists</CardTitle>
            <CardDescription>Manage allowed and blocked entities for security monitoring</CardDescription>
          </div>
          <Button onClick={() => setShowAddForm(!showAddForm)} size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Add Entry
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {showAddForm && (
          <div className="mb-6 p-4 border border-border rounded-lg bg-muted/50">
            <h3 className="text-sm font-semibold mb-4">Add New Entry</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="list-type">List Type</Label>
                <Select value={listType} onValueChange={(v) => setListType(v as "allow" | "block")}>
                  <SelectTrigger id="list-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="allow">Allow</SelectItem>
                    <SelectItem value="block">Block</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="entry-type">Entry Type</Label>
                <Select
                  value={entryType}
                  onValueChange={(v) => setEntryType(v as "hostname" | "ip" | "process" | "username")}
                >
                  <SelectTrigger id="entry-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hostname">Hostname</SelectItem>
                    <SelectItem value="ip">IP Address</SelectItem>
                    <SelectItem value="process">Process</SelectItem>
                    <SelectItem value="username">Username</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="value">Value</Label>
                <Input
                  id="value"
                  placeholder="Enter value..."
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="created-by">Created By</Label>
                <Input
                  id="created-by"
                  placeholder="Your name..."
                  value={createdBy}
                  onChange={(e) => setCreatedBy(e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-2 md:col-span-2">
                <Label htmlFor="reason">Reason (Optional)</Label>
                <Textarea
                  id="reason"
                  placeholder="Why is this being added?"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={2}
                />
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <Button onClick={handleAdd} disabled={loading || !value.trim() || !createdBy.trim()}>
                {loading ? "Adding..." : "Add Entry"}
              </Button>
              <Button onClick={() => setShowAddForm(false)} variant="outline">
                Cancel
              </Button>
            </div>
          </div>
        )}

        <div className="rounded-lg border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>List Type</TableHead>
                <TableHead>Entry Type</TableHead>
                <TableHead>Value</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Created By</TableHead>
                <TableHead>Created At</TableHead>
                <TableHead className="w-[80px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground">
                    No entries found
                  </TableCell>
                </TableRow>
              ) : (
                entries.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell>
                      <Badge variant={entry.list_type === "allow" ? "default" : "destructive"}>{entry.list_type}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{entry.entry_type}</Badge>
                    </TableCell>
                    <TableCell className="font-mono text-sm">{entry.value}</TableCell>
                    <TableCell className="text-sm">{entry.reason || "-"}</TableCell>
                    <TableCell className="text-sm">{entry.created_by}</TableCell>
                    <TableCell className="text-sm">{new Date(entry.created_at).toLocaleString()}</TableCell>
                    <TableCell>
                      <Button onClick={() => handleDelete(entry.id)} variant="ghost" size="sm">
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
