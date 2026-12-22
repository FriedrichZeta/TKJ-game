import { afterEach, describe, expect, it, vi } from 'vitest'
import { createStorage } from '../src/store/storageAdapter.js'

afterEach(() => { delete window.storage; vi.restoreAllMocks() })

describe('StorageAdapter', () => {
  it('uses localStorage by default', async () => {
    const s = createStorage()
    await s.save({ xp: 5 })
    expect(await createStorage().load()).toEqual({ xp: 5 })
    await s.clear()
    expect(await s.load()).toBeNull()
  })
  it('prefers artifact storage when it exists', async () => {
    const m = new Map()
    window.storage = { get: async k => m.has(k) ? { value: m.get(k) } : null, set: async (k, v) => { m.set(k, v) }, delete: async k => { m.delete(k) } }
    await createStorage().save({ xp: 7 })
    expect(m.size).toBe(1)
    expect(await createStorage().load()).toEqual({ xp: 7 })
  })
  it('falls back to memory when localStorage is blocked', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked') })
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked') })
    const s = createStorage()
    await s.save({ xp: 9 })
    expect(await s.load()).toEqual({ xp: 9 })
    expect(s.persistent()).toBe(false)
  })
  it('survives corrupted saved data', async () => {
    localStorage.setItem('netquest.progress', '{oops')
    expect(await createStorage().load()).toBeNull()
  })
})
