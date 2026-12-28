import { format, parseISO } from "date-fns"

/** Trip dates have no time. parseISO reads them as local days; new Date() would
 * read them as UTC, which is the day before in the Americas. */
export function formatDateRange(start?: string | null, end?: string | null) {
  if (!start) return null
  const from = format(parseISO(start), "MMM dd, yyyy")
  if (!end) return from
  const to = format(parseISO(end), "MMM dd, yyyy")
  return from === to ? from : `${from} – ${to}`
}
