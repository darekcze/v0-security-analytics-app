import { NextResponse } from "next/server"
import { executeQuery } from "@/lib/db"

export async function POST() {
  try {
    // Execute the stored procedure to run daily security reports
    const query = "EXEC sp_run_daily_security_reports"
    await executeQuery(query)

    return NextResponse.json({
      success: true,
      message: "Daily security reports executed successfully",
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("[v0] Error running daily reports:", error)
    return NextResponse.json({ error: "Failed to run daily reports" }, { status: 500 })
  }
}
