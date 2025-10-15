// Utility for managing demo mode state
export function getDemoMode(): boolean {
  if (typeof window === "undefined") return true // Default to demo mode on server
  const stored = localStorage.getItem("demoMode")
  return stored === null ? true : stored === "true" // Default to true if not set
}

export function setDemoMode(enabled: boolean): void {
  if (typeof window !== "undefined") {
    localStorage.setItem("demoMode", enabled.toString())
  }
}
