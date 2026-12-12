import { test } from 'node:test'
import assert from 'node:assert/strict'
import { handle } from '../src/server.js'

const ask = (path) => handle(new URL(path, 'http://localhost'))

test('the fee address answers with cents and a formatted fee', () => {
  assert.deepEqual(ask('/api/fee?days=6'), { status: 200, body: { daysLate: 6, feeCents: 100, fee: '$1.00' } })
})

test('the fee address refuses days that are not a whole number', () => {
  assert.equal(ask('/api/fee?days=abc').status, 422)
  assert.equal(ask('/api/fee?days=-3').status, 422)
})

test('other addresses are left to the page handler', () => {
  assert.equal(ask('/somewhere'), null)
})

test('the due date address answers 21 days after the borrowed date', () => {
  assert.deepEqual(ask('/api/due?borrowed=2026-03-02'), { status: 200, body: { borrowedOn: '2026-03-02', dueOn: '2026-03-23' } })
})

test('the due date counts weekends as loan days', () => {
  // Borrowed on a Friday: 21 calendar days later is also a Friday, weekends included.
  assert.deepEqual(ask('/api/due?borrowed=2026-12-11').body, { borrowedOn: '2026-12-11', dueOn: '2027-01-01' })
})

test('the due date address refuses anything that is not a real day', () => {
  assert.equal(ask('/api/due?borrowed=abc').status, 422)
  assert.equal(ask('/api/due').status, 422)
  assert.equal(ask('/api/due?borrowed=2026-02-30').status, 422)
  assert.equal(ask('/api/due?borrowed=March 2 2026').status, 422)
})

test('the fee address is unchanged by the due date', () => {
  assert.deepEqual(ask('/api/fee?days=6&borrowed=2026-03-02'), { status: 200, body: { daysLate: 6, feeCents: 100, fee: '$1.00' } })
})

test('the page has a Borrowed on date field and shows the due date beside the fee', async () => {
  const { readFile } = await import('node:fs/promises')
  const html = await readFile(new URL('../public/index.html', import.meta.url), 'utf8')
  assert.match(html, /<label for="borrowed">Borrowed on<\/label>/)
  assert.match(html, /<input id="borrowed" name="borrowed" type="date"/)
  assert.match(html, /\/api\/due\?borrowed=/)
  assert.match(html, /Due back:/)
})
