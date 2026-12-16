import { test } from 'node:test'
import assert from 'node:assert/strict'
import { handle, renderPage } from '../src/server.js'
import { FEE_CAP_CENTS } from '../src/fees.js'

const ask = (path) => handle(new URL(path, 'http://localhost'))

test('the fee address answers with cents and a formatted fee', () => {
  assert.deepEqual(ask('/api/fee?days=6'), { status: 200, body: { daysLate: 6, feeCents: 120, fee: '$1.20' } })
})

test('the fee address refuses days that are not a whole number', () => {
  assert.equal(ask('/api/fee?days=abc').status, 422)
  assert.equal(ask('/api/fee?days=-3').status, 422)
})

test('other addresses are left to the page handler', () => {
  assert.equal(ask('/somewhere'), null)
})

test('the page says the most a late fee can be, read from FEE_CAP_CENTS', async () => {
  const html = await renderPage()
  assert.equal(FEE_CAP_CENTS, 1000)
  assert.match(html, /At most \$10\.00 per loan\./)
  assert.doesNotMatch(html, /\{\{FEE_CAP\}\}/)
})
