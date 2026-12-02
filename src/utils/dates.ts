const DAY_MS = 86_400_000

export function daysSince(iso: string | null, now: number = Date.now()): number {
  if (!iso) return 0
  const t = Date.parse(iso)
  if (Number.isNaN(t)) return 0
  return Math.max(0, Math.floor((now - t) / DAY_MS))
}

function plural(n: number, unit: string): string {
  return `${n} ${unit}${n === 1 ? '' : 's'}`
}

/** "3 days", "14 months", "5 years". Used for "ago" and "Rested" text. */
export function formatSpan(days: number): string {
  if (days < 60) return plural(Math.max(days, 0), 'day')
  if (days < 730) return plural(Math.floor(days / 30.44), 'month')
  return plural(Math.floor(days / 365), 'year')
}

export function formatRested(days: number): string {
  return `Rested ${formatSpan(days)}`
}

export function formatDate(iso: string | null): string {
  if (!iso) return 'Unknown'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return 'Unknown'
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}
