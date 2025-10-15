"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import dynamic from "next/dynamic"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { IPInfo } from "@/lib/types"

const ForceGraph2D = dynamic(() => import("react-force-graph-2d"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[600px] flex items-center justify-center text-muted-foreground">Loading graph...</div>
  ),
})

interface GraphNode {
  id: string
  label: string
  type: "source" | "destination"
  ip?: string
}

interface GraphEdge {
  source: string
  target: string
  label: string
  weight: number
}

interface LateralGraphProps {
  nodes: GraphNode[]
  edges: GraphEdge[]
}

export function LateralGraph({ nodes, edges }: LateralGraphProps) {
  const [hoveredNode, setHoveredNode] = useState<GraphNode | null>(null)
  const [ipInfo, setIpInfo] = useState<IPInfo | null>(null)
  const [loadingIpInfo, setLoadingIpInfo] = useState(false)
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 })
  const graphRef = useRef<any>()
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (hoveredNode?.ip) {
      console.log("[v0] Fetching IP info for:", hoveredNode.ip)
      setLoadingIpInfo(true)
      fetch(`/api/ipinfo?ip=${hoveredNode.ip}`)
        .then((res) => res.json())
        .then((data) => {
          console.log("[v0] IP info received:", data)
          setIpInfo(data)
          setLoadingIpInfo(false)
        })
        .catch((err) => {
          console.log("[v0] IP info fetch error:", err)
          setLoadingIpInfo(false)
        })
    } else {
      setIpInfo(null)
    }
  }, [hoveredNode])

  const handleNodeHover = useCallback((node: any, prevNode: any) => {
    console.log("[v0] Node hover:", node?.id || "none")
    setHoveredNode(node || null)
  }, [])

  const nodeCanvasObject = useCallback(
    (node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
      const label = node.label
      const fontSize = 12 / globalScale
      const nodeRadius = 5

      // Draw node circle
      ctx.beginPath()
      ctx.arc(node.x, node.y, nodeRadius, 0, 2 * Math.PI)
      ctx.fillStyle = node.type === "source" ? "rgb(59, 130, 246)" : "rgb(234, 179, 8)"
      ctx.fill()

      // Draw border if hovered
      if (hoveredNode?.id === node.id) {
        ctx.strokeStyle = "rgb(255, 255, 255)"
        ctx.lineWidth = 2 / globalScale
        ctx.stroke()
      }

      // Draw label
      ctx.font = `${fontSize}px sans-serif`
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillStyle = "rgb(226, 232, 240)"
      ctx.fillText(label, node.x, node.y - nodeRadius - 5 / globalScale)
    },
    [hoveredNode],
  )

  const linkCanvasObject = useCallback((link: any, ctx: CanvasRenderingContext2D) => {
    ctx.strokeStyle = "rgba(100, 116, 139, 0.3)"
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(link.source.x, link.source.y)
    ctx.lineTo(link.target.x, link.target.y)
    ctx.stroke()
  }, [])

  const handleMouseMove = useCallback((event: MouseEvent) => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect()
      setTooltipPos({
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      })
    }
  }, [])

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove)
    return () => window.removeEventListener("mousemove", handleMouseMove)
  }, [handleMouseMove])

  useEffect(() => {
    if (graphRef.current) {
      const fg = graphRef.current

      // Apply forces to keep nodes centered and contained
      fg.d3Force("charge")?.strength(-100)
      fg.d3Force("link")?.distance(100)
      fg.d3Force("center", () => {
        const centerForce = require("d3-force").forceCenter(400, 300)
        return centerForce
      })
      fg.d3Force("collision", () => {
        const collisionForce = require("d3-force").forceCollide(30)
        return collisionForce
      })
    }
  }, [])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Lateral Movement Graph</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-blue-500" />
              <span className="text-muted-foreground">Source Hosts</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-yellow-500" />
              <span className="text-muted-foreground">Destination Hosts</span>
            </div>
            <span className="text-muted-foreground text-xs ml-auto">Drag nodes to rearrange • Hover for details</span>
          </div>
          <div ref={containerRef} className="relative border border-border rounded-lg overflow-hidden bg-black">
            <ForceGraph2D
              ref={graphRef}
              graphData={{ nodes, links: edges }}
              nodeId="id"
              nodeLabel={() => ""}
              nodeCanvasObject={nodeCanvasObject}
              linkCanvasObject={linkCanvasObject}
              onNodeHover={handleNodeHover}
              onNodeDragEnd={(node: any) => {
                node.fx = node.x
                node.fy = node.y
              }}
              enableNodeDrag={true}
              enableZoomInteraction={true}
              enablePanInteraction={true}
              width={800}
              height={600}
              backgroundColor="rgba(0, 0, 0, 0)"
              cooldownTicks={100}
              d3AlphaDecay={0.02}
              d3VelocityDecay={0.3}
            />
            {hoveredNode && (
              <div
                className="absolute z-50 bg-card border border-border rounded-lg shadow-lg p-3 text-sm pointer-events-none"
                style={{
                  left: `${tooltipPos.x + 15}px`,
                  top: `${tooltipPos.y + 15}px`,
                  maxWidth: "300px",
                }}
              >
                <div className="font-semibold text-foreground mb-2">{hoveredNode.label}</div>
                {hoveredNode.ip && (
                  <>
                    <div className="text-muted-foreground mb-1">
                      <span className="font-medium">IP:</span> {hoveredNode.ip}
                    </div>
                    {loadingIpInfo && <div className="text-muted-foreground text-xs">Loading IP info...</div>}
                    {ipInfo && !loadingIpInfo && (
                      <div className="space-y-1 text-xs">
                        {ipInfo.hostname && (
                          <div className="text-muted-foreground">
                            <span className="font-medium">Hostname:</span> {ipInfo.hostname}
                          </div>
                        )}
                        {ipInfo.city && ipInfo.region && (
                          <div className="text-muted-foreground">
                            <span className="font-medium">Location:</span> {ipInfo.city}, {ipInfo.region}
                          </div>
                        )}
                        {ipInfo.country && (
                          <div className="text-muted-foreground">
                            <span className="font-medium">Country:</span> {ipInfo.country}
                          </div>
                        )}
                        {ipInfo.org && (
                          <div className="text-muted-foreground">
                            <span className="font-medium">Organization:</span> {ipInfo.org}
                          </div>
                        )}
                        {ipInfo.timezone && (
                          <div className="text-muted-foreground">
                            <span className="font-medium">Timezone:</span> {ipInfo.timezone}
                          </div>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
