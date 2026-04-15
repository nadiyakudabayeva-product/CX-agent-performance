/** Sort key for week labels: supports ISO week `YYYY-Www`, `Www` (e.g. W13), ISO dates, or hash fallback. */
export function weekSortKey(week: string): number {
  const trimmed = week.trim()
  const short = /^W(\d{1,2})$/i.exec(trimmed)
  if (short) {
    return Number.parseInt(short[1], 10)
  }
  const m = /^(\d{4})-W(\d{1,2})$/i.exec(trimmed)
  if (m) {
    const y = Number.parseInt(m[1], 10)
    const w = Number.parseInt(m[2], 10)
    return y * 100 + w
  }
  const t = Date.parse(trimmed)
  if (!Number.isNaN(t)) {
    return t
  }
  let h = 0
  for (let i = 0; i < trimmed.length; i++) {
    h = (h * 31 + trimmed.charCodeAt(i)) | 0
  }
  return h
}

export function compareWeeks(a: string, b: string): number {
  return weekSortKey(a) - weekSortKey(b)
}

/** Prefer the file’s canonical `weeks` array order (e.g. W45…W15) when present. */
export function compareWeeksOrdered(
  canonicalWeeks: string[] | null,
  a: string,
  b: string,
): number {
  if (canonicalWeeks && canonicalWeeks.length > 0) {
    const ia = canonicalWeeks.indexOf(a)
    const ib = canonicalWeeks.indexOf(b)
    if (ia !== -1 && ib !== -1) return ia - ib
    if (ia !== -1) return -1
    if (ib !== -1) return 1
  }
  return compareWeeks(a, b)
}
