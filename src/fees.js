// Late fees for the made-up Larkfield library desk.
// The rules live in docs/RULES.md. Keep the two in step.

export const DAILY_FEE_CENTS = 30
export const GRACE_DAYS = 2
export const FEE_CAP_CENTS = 1000

/**
 * What a loan owes when it comes back `daysLate` days after its due date.
 * The first two days are free. After that it is 30 cents a day, counted from
 * the first day past the grace period, and never more than 10 dollars.
 */
export function lateFeeCents(daysLate) {
  if (!Number.isInteger(daysLate) || daysLate < 0) {
    throw new RangeError('daysLate must be a whole number, zero or more')
  }
  const charged = Math.max(0, daysLate - GRACE_DAYS)
  return Math.min(charged, FEE_CAP_CENTS) * DAILY_FEE_CENTS
}

/** Cents as dollars and cents: 125 becomes "$1.25". */
export function formatCents(cents) {
  return `$${(cents / 100).toFixed(2)}`
}
