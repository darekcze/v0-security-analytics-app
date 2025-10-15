export interface KPIData {
  uncommonEgress: number
  lolbinsWithNetwork: number
  unexpectedListeners: number
  lateralMovement: number
}

export interface UncommonEgressRecord {
  hostname: string
  username: string
  process_name: string
  destination_ip: string
  destination_port: number
  connection_count: number
  first_seen: string
  last_seen: string
}

export interface LOLBinRecord {
  hostname: string
  username: string
  process_name: string
  command_line: string
  destination_ip: string
  destination_port: number
  connection_count: number
  first_seen: string
  last_seen: string
}

export interface UnexpectedListenerRecord {
  hostname: string
  process_name: string
  local_port: number
  protocol: string
  first_seen: string
  last_seen: string
}

export interface LateralMapRecord {
  source_hostname: string
  source_username: string
  destination_hostname: string
  destination_ip: string
  process_name: string
  connection_count: number
  first_seen: string
  last_seen: string
}

export interface AllowBlockListEntry {
  id: number
  list_type: "allow" | "block"
  entry_type: "hostname" | "ip" | "process" | "username"
  value: string
  reason?: string
  created_at: string
  created_by: string
}

export interface IPInfo {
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
