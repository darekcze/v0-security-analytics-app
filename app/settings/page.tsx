"use client"

import { useEffect, useState } from "react"
import { Play } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { AllowBlockList } from "@/components/allowblock-list"
import type { AllowBlockListEntry } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"
import { getDemoMode, setDemoMode } from "@/lib/demo-mode"

export default function SettingsPage() {
  const [entries, setEntries] = useState<AllowBlockListEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [runningReports, setRunningReports] = useState(false)
  const [demoModeEnabled, setDemoModeEnabled] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    setDemoModeEnabled(getDemoMode())
  }, [])

  const fetchEntries = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/settings/allowblock")
      if (response.ok) {
        const data = await response.json()
        setEntries(data)
      }
    } catch (error) {
      console.error("[v0] Error fetching entries:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEntries()
  }, [])

  const handleRunReports = async () => {
    setRunningReports(true)
    try {
      const response = await fetch("/api/settings/run-reports", {
        method: "POST",
      })

      if (response.ok) {
        const data = await response.json()
        toast({
          title: "Success",
          description: data.message,
        })
      } else {
        toast({
          title: "Error",
          description: "Failed to run daily reports",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("[v0] Error running reports:", error)
      toast({
        title: "Error",
        description: "Failed to run daily reports",
        variant: "destructive",
      })
    } finally {
      setRunningReports(false)
    }
  }

  const handleDemoModeToggle = (checked: boolean) => {
    setDemoModeEnabled(checked)
    setDemoMode(checked)
    toast({
      title: checked ? "Demo Mode Enabled" : "Demo Mode Disabled",
      description: checked
        ? "Using mockup data for all reports. Refresh pages to see changes."
        : "Connecting to SQL Server for live data. Refresh pages to see changes.",
    })
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground mt-1">Configure security monitoring settings and manage lists</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Demo Mode</CardTitle>
          <CardDescription>
            Use mockup data instead of connecting to SQL Server. Useful for testing and development.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3">
            <Switch id="demo-mode" checked={demoModeEnabled} onCheckedChange={handleDemoModeToggle} />
            <Label htmlFor="demo-mode" className="cursor-pointer">
              {demoModeEnabled ? "Demo mode enabled (using mockup data)" : "Demo mode disabled (using live SQL data)"}
            </Label>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Daily Security Reports</CardTitle>
          <CardDescription>Manually trigger the daily security report generation process</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleRunReports} disabled={runningReports}>
            <Play className="h-4 w-4 mr-2" />
            {runningReports ? "Running Reports..." : "Run Daily Reports"}
          </Button>
        </CardContent>
      </Card>

      {loading ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">Loading...</CardContent>
        </Card>
      ) : (
        <AllowBlockList entries={entries} onRefresh={fetchEntries} />
      )}
    </div>
  )
}
