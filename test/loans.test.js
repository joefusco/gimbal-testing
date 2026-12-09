import { test } from 'node:test'
import assert from 'node:assert/strict'
import { canRenew, daysLate, dueDate, isoDay, returnSummary } from '../src/loans.js'

test('a loan is due 21 days after it was borrowed', () => {
  assert.equal(isoDay(dueDate('2026-03-02')), '2026-03-23')
})

test('each renewal adds another 21 days', () => {
  assert.equal(isoDay(dueDate('2026-03-02', 2)), '2026-05-04')
})

test('a loan cannot be renewed a third time', () => {
  assert.throws(() => dueDate('2026-03-02', 3), RangeError)
  assert.equal(canRenew({ borrowedOn: '2026-03-02', renewals: 2 }, '2026-03-10'), false)
})

test('an overdue loan cannot be renewed', () => {
  assert.equal(canRenew({ borrowedOn: '2026-03-02', renewals: 0 }, '2026-03-24'), false)
})

test('a loan can be renewed on the day it is due', () => {
  assert.equal(canRenew({ borrowedOn: '2026-03-02', renewals: 0 }, '2026-03-23'), true)
})

test('a book back early is zero days late, not a negative number', () => {
  assert.equal(daysLate('2026-03-23', '2026-03-20'), 0)
})

test('the return summary carries the due date, the days late and the fee', () => {
  const summary = returnSummary({ title: 'The Salt Road', borrowedOn: '2026-03-02', renewals: 0 }, '2026-03-28')
  assert.deepEqual(summary, { title: 'The Salt Road', dueOn: '2026-03-23', daysLate: 5, feeCents: 75 })
})
