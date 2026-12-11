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

test('the fee address gives the due date 21 days after the borrowed date', () => {
  assert.deepEqual(ask('/api/fee?days=6&borrowedOn=2026-12-01'), {
    status: 200,
    body: { daysLate: 6, feeCents: 100, fee: '$1.00', dueOn: '2026-12-22' }
  })
})

test('the fee address refuses a borrowed date that is not a date', () => {
  assert.equal(ask('/api/fee?days=6&borrowedOn=soon').status, 422)
})

test('other addresses are left to the page handler', () => {
  assert.equal(ask('/somewhere'), null)
})
