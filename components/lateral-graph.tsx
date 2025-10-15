"use client"

import type React from "react"

import { useEffect, useRef, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { IPInfo } from "@/lib/types"

interface GraphNode {
  id: string
  label: string
  type: "source" | "destination"
  ip?: string
  x?: number
  y?: number
  vx?: number
  vy?: number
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
  const [nodeMap, setNodeMap] = useState<Map<string, GraphNode>>(new Map())
  const [hoveredNode, setHoveredNode] = useState<GraphNode | null>(null)
  const [draggedNode, setDraggedNode] = useState<GraphNode | null>(null)
  const [ipInfo, setIpInfo] = useState<IPInfo | null>(null)
  const [loadingIpInfo, setLoadingIpInfo] = useState(false)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const animationFrameRef = useRef<number>()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const width = canvas.width
    const height = canvas.height

    const newNodeMap = new Map<string, GraphNode>()
    nodes.forEach((node, index) => {
      const angle = (index / nodes.length) * 2 * Math.PI
      const radius = Math.min(width, height) * 0.35
      newNodeMap.set(node.id, {
        ...node,
        x: width / 2 + radius * Math.cos(angle),
        y: height / 2 + radius * Math.sin(angle),
        vx: 0,
        vy: 0,
      })
    })

    setNodeMap(newNodeMap)
  }, [nodes])

  useEffect(() => {
    if (hoveredNode?.ip && !draggedNode) {
      setLoadingIpInfo(true)
      fetch(`/api/ipinfo?ip=${hoveredNode.ip}`)
        .then((res) => res.json())
        .then((data) => {
          setIpInfo(data)
          setLoadingIpInfo(false)
        })
        .catch(() => {
          setLoadingIpInfo(false)
        })
    } else {
      setIpInfo(null)
    }
  }, [hoveredNode, draggedNode])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height

    const render = () => {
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

        const isHovered = hoveredNode?.id === node.id
        const isDragged = draggedNode?.id === node.id

        ctx.beginPath()
        ctx.arc(node.x, node.y, isHovered || isDragged ? 10 : 8, 0, 2 * Math.PI)
        ctx.fillStyle = node.type === "source" ? "rgb(59, 130, 246)" : "rgb(234, 179, 8)"
        ctx.fill()
        ctx.strokeStyle = isHovered || isDragged ? "rgb(255, 255, 255)" : "rgba(255, 255, 255, 0.3)"
        ctx.lineWidth = isHovered || isDragged ? 3 : 2
        ctx.stroke()

        // Draw labels
        ctx.fillStyle = "rgb(226, 232, 240)"
        ctx.font = isHovered || isDragged ? "bold 12px sans-serif" : "11px sans-serif"
        ctx.textAlign = "center"
        ctx.fillText(node.label, node.x, node.y - 15)
      })

      animationFrameRef.current = requestAnimationFrame(render)
    }

    render()

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [nodeMap, edges, hoveredNode, draggedNode])

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    setMousePos({ x: e.clientX, y: e.clientY })

    // Handle dragging
    if (draggedNode) {
      const newNodeMap = new Map(nodeMap)
      const node = newNodeMap.get(draggedNode.id)
      if (node) {
        node.x = x
        node.y = y
        newNodeMap.set(draggedNode.id, node)
        setNodeMap(newNodeMap)
      }
      return
    }

    // Check for hover
    let foundNode: GraphNode | null = null
    nodeMap.forEach((node) => {
      if (!node.x || !node.y) return
      const distance = Math.sqrt((x - node.x) ** 2 + (y - node.y) ** 2)
      if (distance < 10) {
        foundNode = node
      }
    })

    setHoveredNode(foundNode)
  }

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (hoveredNode) {
      setDraggedNode(hoveredNode)
    }
  }

  const handleMouseUp = () => {
    setDraggedNode(null)
  }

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
          <div className="relative">
            <canvas
              ref={canvasRef}
              width={800}
              height={600}
              className="w-full border border-border rounded-lg cursor-move"
              onMouseMove={handleMouseMove}
              onMouseDown={handleMouseDown}
              onMouseUp={handleMouseUp}
              onMouseLeave={() => {
                setHoveredNode(null)
                setDraggedNode(null)
              }}
            />
            {hoveredNode && !draggedNode && (
              <div
                className="absolute z-10 bg-card border border-border rounded-lg shadow-lg p-3 text-sm pointer-events-none"
                style={{
                  left: mousePos.x + 15,
                  top: mousePos.y + 15,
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
