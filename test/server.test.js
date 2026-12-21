import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { fileURLToPath } from 'node:url'
import { handle, renderPage, server } from '../src/server.js'
import { FEE_CAP_CENTS, GRACE_DAYS } from '../src/fees.js'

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
  assert.deepEqual(ask('/api/fee?days=6&borrowed=2026-03-02'), ask('/api/fee?days=6'))
})

test('the page has a Borrowed on date field and shows the due date beside the fee', async () => {
  const { readFile } = await import('node:fs/promises')
  const html = await readFile(new URL('../public/index.html', import.meta.url), 'utf8')
  assert.match(html, /<label for="borrowed">Borrowed on<\/label>/)
  assert.match(html, /<input id="borrowed" name="borrowed" type="date"/)
  assert.match(html, /\/api\/due\?borrowed=/)
  assert.match(html, /Due back:/)
})

test('the page says how many grace days a loan gets, read from GRACE_DAYS', async () => {
  const html = await renderPage()
  assert.match(html, new RegExp(`A loan gets ${GRACE_DAYS} grace days? before fees start`))
  assert.doesNotMatch(html, /\{\{GRACE_DAYS\}\}/)
})

test('the page has a footer that reads Open 9 to 5 and shows the phone number 555-0100', async () => {
  const html = await renderPage()
  assert.match(html, /<footer[^>]*>\s*Open 9 to 5\b[^<]*\b555-0100\s*<\/footer>/)
})

// The real server on a free port, for the lines that only run per request.
async function withServer(run) {
  await new Promise((resolve) => server.listen(0, resolve))
  try {
    await run(`http://localhost:${server.address().port}`)
  } finally {
    await new Promise((resolve) => server.close(resolve))
  }
}

test('the server answers the fee address with JSON', async () => {
  await withServer(async (base) => {
    const response = await fetch(`${base}/api/fee?days=6`)
    assert.equal(response.status, 200)
    assert.equal(response.headers.get('content-type'), 'application/json')
    assert.deepEqual(await response.json(), { daysLate: 6, feeCents: 120, fee: '$1.20' })
  })
})

test('the server answers bad days with 422 JSON', async () => {
  await withServer(async (base) => {
    const response = await fetch(`${base}/api/fee?days=abc`)
    assert.equal(response.status, 422)
    assert.equal(response.headers.get('content-type'), 'application/json')
    assert.deepEqual(await response.json(), { error: 'days must be a whole number, zero or more' })
  })
})

test('the server keeps the fee at the 10 dollar cap', async () => {
  await withServer(async (base) => {
    const response = await fetch(`${base}/api/fee?days=500`)
    assert.deepEqual(await response.json(), { daysLate: 500, feeCents: 1000, fee: '$10.00' })
  })
})

test('the server serves the desk page at /', async () => {
  await withServer(async (base) => {
    const response = await fetch(`${base}/`)
    assert.equal(response.status, 200)
    assert.equal(response.headers.get('content-type'), 'text/html; charset=utf-8')
    assert.equal(await response.text(), await renderPage())
  })
})

test('the server answers other addresses with 404', async () => {
  await withServer(async (base) => {
    const response = await fetch(`${base}/somewhere`)
    assert.equal(response.status, 404)
    assert.equal(response.headers.get('content-type'), 'text/plain')
    assert.equal(await response.text(), 'Nothing here.')
  })
})

test('running src/server.js directly listens on PORT', async () => {
  // Ask the system for a free port, then hand it to the child.
  const probe = createServer()
  await new Promise((resolve) => probe.listen(0, resolve))
  const port = probe.address().port
  await new Promise((resolve) => probe.close(resolve))

  const script = fileURLToPath(new URL('../src/server.js', import.meta.url))
  // Node writes a child's coverage only on a normal exit, so SIGTERM must end it with process.exit.
  const exitOnTerm = "data:text/javascript,process.on('SIGTERM',()=>process.exit(0))"
  const child = spawn(process.execPath, ['--import', exitOnTerm, script], { env: { ...process.env, PORT: String(port) } })
  const exited = new Promise((resolve) => {
    child.once('exit', resolve)
    child.once('error', resolve)
  })
  try {
    const line = await new Promise((resolve, reject) => {
      child.stdout.once('data', (chunk) => resolve(String(chunk).trim()))
      child.once('error', reject)
      child.once('exit', (code) => reject(new Error(`server exited with ${code}`)))
    })
    assert.equal(line, `Larkfield desk on http://localhost:${port}`)
    const response = await fetch(`http://localhost:${port}/api/fee?days=3`)
    assert.equal(response.status, 200)
  } finally {
    child.kill()
    await exited
  }
  assert.equal(await exited, 0)
})

test('the page says the most a late fee can be, read from FEE_CAP_CENTS', async () => {
  const html = await renderPage()
  assert.equal(FEE_CAP_CENTS, 1000)
  assert.match(html, /At most \$10\.00 per loan\./)
  assert.doesNotMatch(html, /\{\{FEE_CAP\}\}/)
})
