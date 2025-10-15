"use client"

import { useEffect, useRef, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface GraphNode {
  id: string
  label: string
  type: "source" | "destination"
  x?: number
  y?: number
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
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [hoveredNode, setHoveredNode] = useState<string | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height

    // Simple force-directed layout simulation
    const nodeMap = new Map<string, GraphNode>()
    nodes.forEach((node, index) => {
      const angle = (index / nodes.length) * 2 * Math.PI
      const radius = Math.min(width, height) * 0.35
      nodeMap.set(node.id, {
        ...node,
        x: width / 2 + radius * Math.cos(angle),
        y: height / 2 + radius * Math.sin(angle),
      })
    })

    // Clear canvas
    ctx.clearRect(0, 0, width, height)

    // Draw edges
    ctx.strokeStyle = "rgba(100, 116, 139, 0.3)"
    ctx.lineWidth = 1
    edges.forEach((edge) => {
      const source = nodeMap.get(edge.source)
      const target = nodeMap.get(edge.target)
      if (source && target && source.x && source.y && target.x && target.y) {
        ctx.beginPath()
        ctx.moveTo(source.x, source.y)
        ctx.lineTo(target.x, target.y)
        ctx.stroke()
      }
    })

    // Draw nodes
    nodeMap.forEach((node) => {
      if (!node.x || !node.y) return

      ctx.beginPath()
      ctx.arc(node.x, node.y, 8, 0, 2 * Math.PI)
      ctx.fillStyle = node.type === "source" ? "rgb(59, 130, 246)" : "rgb(234, 179, 8)"
      ctx.fill()
      ctx.strokeStyle = hoveredNode === node.id ? "rgb(255, 255, 255)" : "rgba(255, 255, 255, 0.3)"
      ctx.lineWidth = 2
      ctx.stroke()

      // Draw labels
      ctx.fillStyle = "rgb(226, 232, 240)"
      ctx.font = "11px sans-serif"
      ctx.textAlign = "center"
      ctx.fillText(node.label, node.x, node.y - 15)
    })
  }, [nodes, edges, hoveredNode])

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
          </div>
          <canvas ref={canvasRef} width={800} height={600} className="w-full border border-border rounded-lg" />
        </div>
      </CardContent>
    </Card>
  )
}
