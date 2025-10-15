"use client"
import { Activity, AlertTriangle, Database, Home, Network, Search, Settings, Shield } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
} from "@/components/ui/sidebar"

const items = [
  {
    title: "Dashboard",
    url: "/",
    icon: Home,
  },
  {
    title: "Uncommon Egress",
    url: "/reports/uncommon-egress",
    icon: Network,
  },
  {
    title: "LOLBins Activity",
    url: "/reports/lolbins",
    icon: AlertTriangle,
  },
  {
    title: "Unexpected Listeners",
    url: "/reports/listeners",
    icon: Database,
  },
  {
    title: "Lateral Map",
    url: "/reports/lateral-map",
    icon: Activity,
  },
  {
    title: "Hunt",
    url: "/hunt",
    icon: Search,
  },
  {
    title: "Settings",
    url: "/settings",
    icon: Settings,
  },
]

export function AppSidebar() {
  const pathname = usePathname()

  return (
    <Sidebar>
      <SidebarHeader className="border-b border-sidebar-border px-4 py-4">
        <div className="flex items-center gap-2">
          <Shield className="h-6 w-6 text-sidebar-primary" />
          <div>
            <h2 className="text-sm font-semibold text-sidebar-foreground">Eracent</h2>
            <p className="text-xs text-muted-foreground">Security Reports</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Reports</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={pathname === item.url}>
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}
