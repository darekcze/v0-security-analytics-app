import { type NextRequest, NextResponse } from "next/server"
import { executeQuery } from "@/lib/db"
import { mockUncommonEgress, mockLOLBins, mockUnexpectedListeners, mockLateralMap } from "@/lib/mockup-data"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { searchType, searchValue, startDate, endDate, demo } = body

    if (!searchType || !searchValue) {
      return NextResponse.json({ error: "Search type and value are required" }, { status: 400 })
    }

    if (demo === true) {
      const searchLower = searchValue.toLowerCase()
      let results: any[] = []

      switch (searchType) {
        case "hostname":
          results = [
            ...mockUncommonEgress
              .filter((item) => item.hostname.toLowerCase().includes(searchLower))
              .map((item) => ({ source: "Uncommon Egress", ...item })),
            ...mockLOLBins
              .filter((item) => item.hostname.toLowerCase().includes(searchLower))
              .map((item) => ({ source: "LOLBins", ...item })),
            ...mockUnexpectedListeners
              .filter((item) => item.hostname.toLowerCase().includes(searchLower))
              .map((item) => ({ source: "Listeners", ...item, username: null, destination_ip: null })),
          ]
          break

        case "username":
          results = [
            ...mockUncommonEgress
              .filter((item) => item.username.toLowerCase().includes(searchLower))
              .map((item) => ({ source: "Uncommon Egress", ...item })),
            ...mockLOLBins
              .filter((item) => item.username.toLowerCase().includes(searchLower))
              .map((item) => ({ source: "LOLBins", ...item })),
          ]
          break

        case "process":
          results = [
            ...mockUncommonEgress
              .filter((item) => item.process_name.toLowerCase().includes(searchLower))
              .map((item) => ({ source: "Uncommon Egress", ...item })),
            ...mockLOLBins
              .filter((item) => item.process_name.toLowerCase().includes(searchLower))
              .map((item) => ({ source: "LOLBins", ...item })),
            ...mockUnexpectedListeners
              .filter((item) => item.process_name.toLowerCase().includes(searchLower))
              .map((item) => ({ source: "Listeners", ...item, username: null, destination_ip: null })),
          ]
          break

        case "ip":
          results = [
            ...mockUncommonEgress
              .filter((item) => item.destination_ip.toLowerCase().includes(searchLower))
              .map((item) => ({ source: "Uncommon Egress", ...item })),
            ...mockLOLBins
              .filter((item) => item.destination_ip.toLowerCase().includes(searchLower))
              .map((item) => ({ source: "LOLBins", ...item })),
            ...mockLateralMap
              .filter((item) => item.destination_ip.toLowerCase().includes(searchLower))
              .map((item) => ({
                source: "Lateral Map",
                hostname: item.source_hostname,
                username: item.source_username,
                ...item,
              })),
          ]
          break
      }

      return NextResponse.json({
        results,
        count: results.length,
      })
    }

    let query = ""
    const params: Record<string, any> = {
      searchValue: `%${searchValue}%`,
    }

    if (startDate) {
      params.startDate = startDate
    }
    if (endDate) {
      params.endDate = endDate
    }

    const dateFilter =
      startDate && endDate
        ? `AND last_seen BETWEEN @startDate AND @endDate`
        : startDate
          ? `AND last_seen >= @startDate`
          : endDate
            ? `AND last_seen <= @endDate`
            : ""

    switch (searchType) {
      case "hostname":
        query = `
          SELECT 'Uncommon Egress' as source, hostname, username, process_name, destination_ip, destination_port, last_seen
          FROM vw_uncommon_external_egress
          WHERE hostname LIKE @searchValue ${dateFilter}
          UNION ALL
          SELECT 'LOLBins' as source, hostname, username, process_name, destination_ip, destination_port, last_seen
          FROM vw_lolbins_with_network
          WHERE hostname LIKE @searchValue ${dateFilter}
          UNION ALL
          SELECT 'Listeners' as source, hostname, NULL as username, process_name, NULL as destination_ip, local_port as destination_port, last_seen
          FROM vw_unexpected_listeners
          WHERE hostname LIKE @searchValue ${dateFilter}
          ORDER BY last_seen DESC
        `
        break

      case "username":
        query = `
          SELECT 'Uncommon Egress' as source, hostname, username, process_name, destination_ip, destination_port, last_seen
          FROM vw_uncommon_external_egress
          WHERE username LIKE @searchValue ${dateFilter}
          UNION ALL
          SELECT 'LOLBins' as source, hostname, username, process_name, destination_ip, destination_port, last_seen
          FROM vw_lolbins_with_network
          WHERE username LIKE @searchValue ${dateFilter}
          ORDER BY last_seen DESC
        `
        break

      case "process":
        query = `
          SELECT 'Uncommon Egress' as source, hostname, username, process_name, destination_ip, destination_port, last_seen
          FROM vw_uncommon_external_egress
          WHERE process_name LIKE @searchValue ${dateFilter}
          UNION ALL
          SELECT 'LOLBins' as source, hostname, username, process_name, destination_ip, destination_port, last_seen
          FROM vw_lolbins_with_network
          WHERE process_name LIKE @searchValue ${dateFilter}
          UNION ALL
          SELECT 'Listeners' as source, hostname, NULL as username, process_name, NULL as destination_ip, local_port as destination_port, last_seen
          FROM vw_unexpected_listeners
          WHERE process_name LIKE @searchValue ${dateFilter}
          ORDER BY last_seen DESC
        `
        break

      case "ip":
        query = `
          SELECT 'Uncommon Egress' as source, hostname, username, process_name, destination_ip, destination_port, last_seen
          FROM vw_uncommon_external_egress
          WHERE destination_ip LIKE @searchValue ${dateFilter}
          UNION ALL
          SELECT 'LOLBins' as source, hostname, username, process_name, destination_ip, destination_port, last_seen
          FROM vw_lolbins_with_network
          WHERE destination_ip LIKE @searchValue ${dateFilter}
          UNION ALL
          SELECT 'Lateral Map' as source, source_hostname as hostname, source_username as username, process_name, destination_ip, NULL as destination_port, last_seen
          FROM vw_lateral_map
          WHERE destination_ip LIKE @searchValue ${dateFilter}
          ORDER BY last_seen DESC
        `
        break

      default:
        return NextResponse.json({ error: "Invalid search type" }, { status: 400 })
    }

    const results = await executeQuery(query, params)

    return NextResponse.json({
      results,
      count: results.length,
    })
  } catch (error) {
    console.error("[v0] Error executing hunt query:", error)
    return NextResponse.json({ error: "Failed to execute search" }, { status: 500 })
  }
}
