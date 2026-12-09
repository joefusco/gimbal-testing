// Loans at the made-up Larkfield library desk.

import { lateFeeCents } from './fees.js'

export const LOAN_DAYS = 21
export const MAX_RENEWALS = 2

const DAY_MS = 24 * 60 * 60 * 1000

/** The date a loan is due: 21 days after it was borrowed, plus 21 for each renewal. */
export function dueDate(borrowedOn, renewals = 0) {
  if (!Number.isInteger(renewals) || renewals < 0 || renewals > MAX_RENEWALS) {
    throw new RangeError(`renewals must be between 0 and ${MAX_RENEWALS}`)
  }
  return new Date(startOfDay(borrowedOn).getTime() + LOAN_DAYS * (renewals + 1) * DAY_MS)
}

/** Whole days between the due date and the day it came back. Zero when it is on time or early. */
export function daysLate(dueOn, returnedOn) {
  const diff = startOfDay(returnedOn).getTime() - startOfDay(dueOn).getTime()
  return Math.max(0, Math.round(diff / DAY_MS))
}

/** A loan can be renewed until it has been renewed twice, and never once it is overdue. */
export function canRenew(loan, today) {
  if (loan.renewals >= MAX_RENEWALS) return false
  return daysLate(dueDate(loan.borrowedOn, loan.renewals), today) === 0
}

/** Everything the desk shows when a book comes back. */
export function returnSummary(loan, returnedOn) {
  const due = dueDate(loan.borrowedOn, loan.renewals)
  const late = daysLate(due, returnedOn)
  return { title: loan.title, dueOn: isoDay(due), daysLate: late, feeCents: lateFeeCents(late) }
}

export function isoDay(date) {
  return startOfDay(date).toISOString().slice(0, 10)
}

function startOfDay(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) throw new RangeError('not a date')
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))
}
