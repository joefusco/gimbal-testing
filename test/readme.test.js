import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

test('the README says the desk is open 9 to 5 on weekdays and closed on public holidays', async () => {
  const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8')
  assert.match(readme, /^The desk is open 9 to 5 on weekdays and closed on public holidays\.$/m)
})
