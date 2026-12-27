export function usd(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '—'
  const n = Number(value)
  const options = n >= 1 ? { maximumFractionDigits: 2 } : { maximumSignificantDigits: 4 }
  return `$${n.toLocaleString('en-US', options)}`
}
