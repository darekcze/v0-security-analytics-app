import { type NextRequest, NextResponse } from "next/server"
import { executeQuery } from "@/lib/db"
import type { UncommonEgressRecord } from "@/lib/types"
import { mockUncommonEgress } from "@/lib/mockup-data"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const demoMode = searchParams.get("demo") === "true"

    if (demoMode) {
      const search = searchParams.get("search") || ""
      const page = Number.parseInt(searchParams.get("page") || "1")
      const limit = Number.parseInt(searchParams.get("limit") || "50")

      let filteredData = mockUncommonEgress
      if (search) {
        const searchLower = search.toLowerCase()
        filteredData = mockUncommonEgress.filter(
          (item) =>
            item.hostname.toLowerCase().includes(searchLower) ||
            item.username.toLowerCase().includes(searchLower) ||
            item.process_name.toLowerCase().includes(searchLower) ||
            item.destination_ip.toLowerCase().includes(searchLower),
        )
      }

      const total = filteredData.length
      const offset = (page - 1) * limit
      const paginatedData = filteredData.slice(offset, offset + limit)

      return NextResponse.json({
        data: paginatedData,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      })
    }

    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "50")
    const sortBy = searchParams.get("sortBy") || "last_seen"
    const sortOrder = searchParams.get("sortOrder") || "DESC"
    const search = searchParams.get("search") || ""

    const offset = (page - 1) * limit

    let whereClause = ""
    const params: Record<string, any> = {}

    if (search) {
      whereClause = `WHERE hostname LIKE @search OR username LIKE @search OR process_name LIKE @search OR destination_ip LIKE @search`
      params.search = `%${search}%`
    }

    const countQuery = `SELECT COUNT(*) as total FROM vw_uncommon_external_egress ${whereClause}`
    const countResult = await executeQuery<{ total: number }>(countQuery, params)
    const total = countResult[0]?.total || 0

    const dataQuery = `
      SELECT * FROM vw_uncommon_external_egress 
      ${whereClause}
      ORDER BY ${sortBy} ${sortOrder}
      OFFSET @offset ROWS
      FETCH NEXT @limit ROWS ONLY
    `

    const data = await executeQuery<UncommonEgressRecord>(dataQuery, {
      ...params,
      offset,
      limit,
    })

    return NextResponse.json({
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("[v0] Error fetching uncommon egress data:", error)
    return NextResponse.json({ error: "Failed to fetch data" }, { status: 500 })
  }
}
