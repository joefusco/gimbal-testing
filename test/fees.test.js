import { test } from 'node:test'
import assert from 'node:assert/strict'
import { formatCents, lateFeeCents } from '../src/fees.js'

test('a book back on time owes nothing', () => {
  assert.equal(lateFeeCents(0), 0)
})

test('the first two days late are free', () => {
  assert.equal(lateFeeCents(1), 0)
  assert.equal(lateFeeCents(2), 0)
})

test('the third day late is the first one charged', () => {
  assert.equal(lateFeeCents(3), 30)
})

test('each further day adds 30 cents', () => {
  assert.equal(lateFeeCents(10), 240)
})

test('the fee stops at twenty-five dollars', () => {
  assert.equal(lateFeeCents(85), 2490)
  assert.equal(lateFeeCents(86), 2500)
  assert.equal(lateFeeCents(400), 2500)
})

test('days late must be a whole number, zero or more', () => {
  assert.throws(() => lateFeeCents(-1), RangeError)
  assert.throws(() => lateFeeCents(1.5), RangeError)
  assert.throws(() => lateFeeCents(Number.NaN), RangeError)
})

test('cents are shown as dollars with two places', () => {
  assert.equal(formatCents(0), '$0.00')
  assert.equal(formatCents(125), '$1.25')
  assert.equal(formatCents(1000), '$10.00')
})
