# How the Larkfield desk works

Everything here is made up. It exists so Gimbal's Atlas has something true to hold and its agents have something to check a change against.

## Loans

- A loan runs for 21 days.
- A loan can be renewed twice. Each renewal adds 21 days.
- A loan that is overdue cannot be renewed.

## Late fees

- The first two days late are free.
- After that the fee is 30 cents a day, counted from the third day.
- The fee never goes above $10.00 for one loan.
- Fees are worked out in whole cents. Dollars only appear when a fee is shown to a person.

## Code

- `src/fees.js` holds the fee rules. `src/loans.js` holds due dates, renewals and the return summary.
- `src/server.js` serves one page and one address, `/api/fee?days=N`.
- There are no dependencies. `node --test` runs the tests and `node src/server.js` starts the desk on port 4173 (or `PORT`).

## How we write tests here

- Name a test for what it proves, in a plain sentence: `'the fee stops at ten dollars'`, never `'testFee2'`.
- A change to a rule changes the test for that rule in the same pull request. Never delete a test to make a change pass.
