import { type NextRequest, NextResponse } from "next/server"

interface IPInfoResponse {
  ip: string
  hostname?: string
  city?: string
  region?: string
  country?: string
  loc?: string
  org?: string
  postal?: string
  timezone?: string
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const ip = searchParams.get("ip")

    if (!ip) {
      return NextResponse.json({ error: "IP address is required" }, { status: 400 })
    }

    // Fetch IP information from ipinfo.io
    const response = await fetch(`https://ipinfo.io/${ip}/json`, {
      headers: {
        Accept: "application/json",
      },
    })

    if (!response.ok) {
      throw new Error("Failed to fetch IP information")
    }

    const data: IPInfoResponse = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error("[v0] Error fetching IP info:", error)
    return NextResponse.json({ error: "Failed to fetch IP information" }, { status: 500 })
  }
}
