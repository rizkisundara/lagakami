/**
 * Convert persisted date values to the YYYY-MM-DD string expected by date inputs.
 * Date-only strings are preserved verbatim to avoid timezone shifts.
 */
export function toCalendarDate(value: Date | string | null | undefined): string {
  if (!value) return ''

  if (typeof value === 'string') {
    const dateOnly = value.match(/^\d{4}-\d{2}-\d{2}/)?.[0]
    if (dateOnly) return dateOnly
  }

  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toISOString().slice(0, 10)
}

/** Store a calendar date at UTC midnight, independent of the server timezone. */
export function calendarDateToUtc(value: string): Date | null {
  if (!value) return null
  const dateOnly = value.match(/^\d{4}-\d{2}-\d{2}$/)?.[0]
  if (!dateOnly) return new Date(value)
  return new Date(`${dateOnly}T00:00:00.000Z`)
}
