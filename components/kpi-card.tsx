import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { LucideIcon } from "lucide-react"
import Link from "next/link"

interface KPICardProps {
  title: string
  value: number
  icon: LucideIcon
  description?: string
  href?: string
}

export function KPICard({ title, value, icon: Icon, description, href }: KPICardProps) {
  const CardWrapper = href ? Link : "div"
  const cardProps = href ? { href, className: "block transition-transform hover:scale-105" } : {}

  return (
    <CardWrapper {...cardProps}>
      <Card className={href ? "cursor-pointer hover:border-primary/50 transition-colors" : ""}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
          <Icon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-foreground">{value.toLocaleString()}</div>
          {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
        </CardContent>
      </Card>
    </CardWrapper>
  )
}
