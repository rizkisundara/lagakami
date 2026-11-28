import { strict as assert } from 'node:assert'
import { test } from 'node:test'

import { calendarDateToUtc, toCalendarDate } from './calendar-date'

test('date-only strings and legacy ISO timestamps keep the intended calendar day', () => {
  assert.equal(toCalendarDate('2026-11-26'), '2026-11-26')
  assert.equal(toCalendarDate('2026-11-26T00:00:00.000Z'), '2026-11-26')
  assert.equal(toCalendarDate(new Date('2026-11-26T00:00:00.000Z')), '2026-11-26')
})

test('optional start and end dates remain empty and persist as null', () => {
  assert.equal(toCalendarDate(null), '')
  assert.equal(toCalendarDate(undefined), '')
  assert.equal(calendarDateToUtc(''), null)
})

test('saving calendar dates uses UTC midnight and round trips without timezone drift', () => {
  for (const date of ['2026-01-01', '2026-11-26', '2026-12-31']) {
    const persisted = calendarDateToUtc(date)
    assert.ok(persisted)
    assert.equal(persisted.toISOString(), `${date}T00:00:00.000Z`)
    assert.equal(toCalendarDate(persisted), date)
  }
})
