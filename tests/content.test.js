import { describe, expect, it } from 'vitest'
import catalog from '../src/content/catalog.json'
import frameworks from '../src/content/frameworks.json'
import { packs, getLevel, getConfig, getPool, builtLevels } from '../src/content/registry.js'
import { cardArt } from '../src/art/cardArt.jsx'
import { engines } from '../src/engines/index.js'
import { STANDARDS } from '../src/content/cabling.js'
import { problems, resolveQuestion } from '../src/generators/index.js'
import en from '../src/i18n/en.json'
import id from '../src/i18n/id.json'

const all = catalog.worlds.flatMap(w => w.levels)
const bilingual = v => typeof v === 'string' ? v.length > 0 : !!(v?.en?.trim() && v?.id?.trim())
const sentences = s => s.split(/[.!?](?:\s|$)/).filter(x => x.trim()).length

describe('catalog', () => {
  it('has 54 levels, 7 bosses, and 8 worlds', () => {
    expect(all.filter(l => /^L\d\d$/.test(l.id))).toHaveLength(54)
    expect(all.filter(l => l.id.startsWith('BOSS'))).toHaveLength(7)
    expect(catalog.worlds).toHaveLength(8)
    expect(new Set(all.map(l => l.id)).size).toBe(61)
  })
  it('is bilingual and uses known domains', () => {
    for (const l of all) {
      expect(bilingual(l.title), l.id).toBe(true)
      for (const d of l.domains) expect(frameworks.domains[d], l.id).toBeTruthy()
    }
  })
})

describe('interface text', () => {
  it('has the same keys and placeholders in both languages', () => {
    expect(Object.keys(id).sort()).toEqual(Object.keys(en).sort())
    const vars = s => (s.match(/\{\w+\}/g) ?? []).sort()
    for (const k in en) expect(vars(id[k]), k).toEqual(vars(en[k]))
  })
})

describe.each([...builtLevels])('level %s', levelId => {
  const level = getLevel(levelId)

  it('has 3 to 6 bilingual cards of at most 3 sentences, each with art', () => {
    expect(level.cards.length).toBeGreaterThanOrEqual(3)
    expect(level.cards.length).toBeLessThanOrEqual(6)
    for (const c of level.cards) {
      expect(cardArt[c.svg], c.svg).toBeTruthy()
      for (const k of ['title', 'body', 'example']) expect(bilingual(c[k])).toBe(true)
      for (const lang of ['en', 'id']) expect(sentences(c.body[lang]), c.body[lang]).toBeLessThanOrEqual(3)
    }
  })

  it('has 1 to 3 stages whose answers are all explained', () => {
    expect(level.stages.length).toBeGreaterThanOrEqual(1)
    expect(level.stages.length).toBeLessThanOrEqual(3)
    for (const s of level.stages) {
      expect(engines[s.engine]).toBeTruthy()
      const c = getConfig(s.config)
      expect(bilingual(c.prompt)).toBe(true)
      if (s.engine === 'CA') {
        for (const r of c.rounds) expect(problems[r.generator]?.(r.params).fields.length, r.generator).toBeGreaterThan(0)
        continue
      }
      for (const h of c.hints) expect(bilingual(h)).toBe(true)
      if (s.engine === 'CR') {
        expect(STANDARDS[c.standard]).toHaveLength(8)
        continue
      }
      for (const i of c.items) {
        expect(bilingual(i.text) && bilingual(i.explain), i.id).toBe(true)
        if (s.engine === 'DD') expect(c.targets.some(t => t.id === i.target), i.id).toBe(true)
      }
    }
  })
  it('matches the engines and domains listed in the catalog', () => {
    const entry = all.find(l => l.id === levelId)
    expect([...new Set(level.stages.map(s => s.engine))]).toEqual(entry.engines)
    expect(level.domains).toEqual(entry.domains)
  })

  const pool = getPool(level.quizPool)
  it('has at least 10 questions with unique ids', () => {
    expect(pool.length).toBeGreaterThanOrEqual(10)
    expect(new Set(pool.map(q => q.id)).size).toBe(pool.length)
  })
  it.each(pool.map(q => [q.id, q]))('%s is complete', (_, raw) => {
    const q = resolveQuestion(raw)
    for (const k of ['text', 'explain', 'hint']) expect(bilingual(q[k]), k).toBe(true)
    expect(frameworks.domains[q.domain]).toBeTruthy()
    expect(q.objectives.length).toBeGreaterThan(0)
    for (const o of q.objectives) expect(frameworks.frameworks[o.split('-')[0]], o).toBeTruthy()
    expect([1, 2, 3]).toContain(q.difficulty)
    expect(q.bloom).toMatch(/^C[1-6]$/)
    if (q.type === 'mcq' || q.type === 'multi') {
      expect(q.options.every(bilingual)).toBe(true)
      if (q.type === 'mcq') expect(q.answer).toHaveLength(1)
      q.options.forEach((_, i) => {
        if (!q.answer.includes(i)) expect(bilingual(q.optionExplain[i]), `option ${i}`).toBe(true)
      })
    } else if (q.type === 'tf') expect(typeof q.answer).toBe('boolean')
    else {
      expect(q.type).toBe('short')
      expect(bilingual(q.display)).toBe(true)
      expect(q.answer.length).toBeGreaterThan(0)
    }
  })
})

it('loads every pack listed in the registry', () => expect(packs.length).toBeGreaterThan(0))
