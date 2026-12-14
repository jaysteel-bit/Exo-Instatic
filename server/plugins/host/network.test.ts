import { describe, expect, it } from 'bun:test'
import { performGatedFetch } from './network'
import type { HostPluginRecord } from './types'

const entry = {
  manifest: { id: 'test.plugin', networkAllowedHosts: ['forms.example.com'] },
  inflightFetches: new Map(),
} as unknown as HostPluginRecord

describe('performGatedFetch', () => {
  it('keeps every Set-Cookie header, not just the last one', async () => {
    // A server-side response: the test setup's happy-dom Headers hides Set-Cookie the way a
    // browser does, so this mock stands in for Bun's native Headers.
    const cookies = ['SESSION=abc; Path=/; Expires=Mon, 28 Dec 2026 10:00:00 GMT; HttpOnly', 'LOGGED_IN=true; Path=/']
    const fetchImpl = (async () => ({
      status: 200, ok: true, statusText: 'OK',
      headers: {
        get: (k: string) => (k.toLowerCase() === 'content-type' ? 'application/json' : null),
        forEach: (cb: (v: string, k: string) => void) => { cb('application/json', 'content-type'); for (const c of cookies) cb(c, 'set-cookie') },
        getSetCookie: () => cookies,
      },
      body: new ReadableStream({ start(c) { c.enqueue(new TextEncoder().encode('{}')); c.close() } }),
    })) as unknown as typeof fetch
    const res = await performGatedFetch(entry, 'https://forms.example.com/graphql', { method: 'POST' }, {
      fetchImpl, resolveHostAddresses: async () => ['93.184.216.34'],
    })
    const joined = res.headers['set-cookie']
    expect(joined).toContain('SESSION=abc')
    expect(joined).toContain('LOGGED_IN=true')
    // The plugin-side split the Exo Forms plugin uses recovers both cookies.
    const names = joined.split(/,(?=\s*[A-Za-z0-9_-]+=)/).map((c) => c.split(';')[0].trim().split('=')[0])
    expect(names).toEqual(['SESSION', 'LOGGED_IN'])
  })
})
