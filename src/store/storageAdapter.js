// Saves one JSON value on the device: artifact storage if the host offers it,
// then localStorage, then memory (lost on reload, so the UI warns about it).
const KEY = 'netquest.progress'

const artifact = {
  available: () => typeof window.storage?.get === 'function' && typeof window.storage?.set === 'function',
  get: async () => (await window.storage.get(KEY))?.value ?? null,
  set: v => window.storage.set(KEY, v),
  remove: () => window.storage.delete(KEY),
}
const local = {
  available: () => {
    try {
      localStorage.setItem(`${KEY}.test`, '1')
      localStorage.removeItem(`${KEY}.test`)
      return true
    } catch {
      return false
    }
  },
  get: async () => localStorage.getItem(KEY),
  set: async v => localStorage.setItem(KEY, v),
  remove: async () => localStorage.removeItem(KEY),
}
const memory = () => {
  let value = null
  return { get: async () => value, set: async v => { value = v }, remove: async () => { value = null } }
}

export function createStorage() {
  const fallback = memory()
  let backend = [artifact, local].find(b => b.available()) ?? fallback

  // A backend can also fail later (quota, private mode): keep playing from memory.
  const attempt = async op => {
    try {
      return await op(backend)
    } catch {
      if (backend === fallback) return null
      backend = fallback
      return op(backend)
    }
  }
  return {
    persistent: () => backend !== fallback,
    save: value => attempt(b => b.set(JSON.stringify(value))),
    clear: () => attempt(b => b.remove()),
    async load() {
      try {
        return JSON.parse(await attempt(b => b.get()))
      } catch {
        return null
      }
    },
  }
}
