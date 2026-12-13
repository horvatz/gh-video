import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  expiresAt,
  parsePreference,
  policyVersion,
  preferenceKey,
  readPreference,
  savePreference,
} from '../src/lib/consent.ts'

const now = Date.UTC(2026, 11, 13)
const allow = { version: policyVersion, youtube: 'allow', decidedAt: now }

test('permission requires an explicit choice under the current policy', () => {
  for (const raw of [
    null,
    '',
    '{',
    'null',
    'true',
    '"accepted"',
    ...[
      {},
      { ...allow, version: policyVersion - 1 },
      { ...allow, version: policyVersion + 1 },
      { ...allow, youtube: true },
      { ...allow, youtube: 'once' },
      { ...allow, decidedAt: String(now) },
      { ...allow, decidedAt: now + 1 },
      { ...allow, decidedAt: 0 },
    ].map((item) => JSON.stringify(item)),
  ]) {
    assert.equal(parsePreference(raw, now), null, raw)
  }
})

test('allow and deny expire at 180 days without extending the duration on reads', () => {
  for (const youtube of ['allow', 'deny']) {
    const choice = { ...allow, youtube }
    const raw = JSON.stringify(choice)
    const expiry = now + 180 * 86400000
    assert.equal(expiresAt(choice), expiry)
    assert.deepEqual(parsePreference(raw, now), choice)
    assert.deepEqual(parsePreference(raw, expiry - 1), choice)
    assert.equal(parsePreference(raw, expiry), null)
  }
})

function useStorage(t, storage) {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage })
  t.after(() => {
    if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor)
    else delete globalThis.localStorage
  })
}

test('reading an empty store writes nothing and obsolete grants are removed', (t) => {
  const data = new Map()
  useStorage(t, {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, val) => data.set(key, val),
    removeItem: (key) => data.delete(key),
  })
  assert.equal(readPreference(), null)
  assert.equal(data.size, 0)
  const saved = savePreference('allow')
  assert.equal(saved.youtube, 'allow')
  assert.deepEqual(readPreference(), saved)
  savePreference('deny')
  assert.equal(readPreference().youtube, 'deny')
  assert.deepEqual([...data.keys()], [preferenceKey])
  data.set(preferenceKey, JSON.stringify({ ...allow, decidedAt: 1 }))
  assert.equal(readPreference(), null)
  assert.equal(data.size, 0)
})

test('a failed replacement attempts to clear any previous grant', (t) => {
  let removed
  useStorage(t, {
    setItem() {
      throw Error('quota')
    },
    removeItem(key) {
      removed = key
    },
  })
  assert.equal(savePreference('deny'), null)
  assert.equal(removed, preferenceKey)
})

test('unavailable storage never implies permission', (t) => {
  function blocked() {
    throw Error('blocked')
  }
  useStorage(t, { getItem: blocked, setItem: blocked, removeItem: blocked })
  assert.equal(readPreference(), null)
  assert.equal(savePreference('allow'), null)
  assert.equal(savePreference('deny'), null)
})
