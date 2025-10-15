import { type NextRequest, NextResponse } from "next/server"
import { executeQuery } from "@/lib/db"
import type { AllowBlockListEntry } from "@/lib/types"

export async function GET() {
  try {
    const query = "SELECT * FROM tbl_allowblock_list ORDER BY created_at DESC"
    const data = await executeQuery<AllowBlockListEntry>(query)
    return NextResponse.json(data)
  } catch (error) {
    console.error("[v0] Error fetching allow/block list:", error)
    return NextResponse.json({ error: "Failed to fetch list" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { list_type, entry_type, value, reason, created_by } = body

    if (!list_type || !entry_type || !value || !created_by) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const query = `
      INSERT INTO tbl_allowblock_list (list_type, entry_type, value, reason, created_by)
      VALUES (@list_type, @entry_type, @value, @reason, @created_by)
    `

    await executeQuery(query, {
      list_type,
      entry_type,
      value,
      reason: reason || null,
      created_by,
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Error adding entry:", error)
    return NextResponse.json({ error: "Failed to add entry" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json({ error: "ID is required" }, { status: 400 })
    }

    const query = "DELETE FROM tbl_allowblock_list WHERE id = @id"
    await executeQuery(query, { id: Number.parseInt(id) })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Error deleting entry:", error)
    return NextResponse.json({ error: "Failed to delete entry" }, { status: 500 })
  }
}
