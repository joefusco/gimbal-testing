// The desk's one page and its one address. No dependencies: node src/server.js

import { dueDate, isoDay } from './loans.js'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { FEE_CAP_CENTS, GRACE_DAYS, formatCents, lateFeeCents } from './fees.js'

const page = fileURLToPath(new URL('../public/index.html', import.meta.url))

/** The desk page, with the grace period and fee cap filled in from src/fees.js. */
export async function renderPage() {
  const html = await readFile(page, 'utf8')
  const grace = `${GRACE_DAYS} grace ${GRACE_DAYS === 1 ? 'day' : 'days'}`
  return html
    .replaceAll('{{GRACE_DAYS}}', grace)
    .replaceAll('{{FEE_CAP}}', formatCents(FEE_CAP_CENTS))
}

export function handle(url) {
  if (url.pathname === '/api/fee') {
    const days = Number(url.searchParams.get('days'))
    try {
      const cents = lateFeeCents(days)
      return { status: 200, body: { daysLate: days, feeCents: cents, fee: formatCents(cents) } }
    } catch {
      return { status: 422, body: { error: 'days must be a whole number, zero or more' } }
    }
  }
  if (url.pathname === '/api/due') {
    const borrowed = url.searchParams.get('borrowed') ?? ''
    // Only a real calendar day in YYYY-MM-DD form: Date would otherwise roll 2026-02-30 over to March.
    if (/^\d{4}-\d{2}-\d{2}$/.test(borrowed)) {
      try {
        if (isoDay(borrowed) === borrowed) {
          return { status: 200, body: { borrowedOn: borrowed, dueOn: isoDay(dueDate(borrowed)) } }
        }
      } catch {}
    }
    return { status: 422, body: { error: 'borrowed must be a date written YYYY-MM-DD' } }
  }
  return null
}

export const server = createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost')
  const answer = handle(url)
  if (answer) {
    response.writeHead(answer.status, { 'content-type': 'application/json' })
    response.end(JSON.stringify(answer.body))
    return
  }
  if (url.pathname === '/') {
    response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
    response.end(await renderPage())
    return
  }
  response.writeHead(404, { 'content-type': 'text/plain' })
  response.end('Nothing here.')
})

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT) || 4173
  server.listen(port, () => console.log(`Larkfield desk on http://localhost:${port}`))
}
