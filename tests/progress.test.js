import { describe, expect, it } from 'vitest'
import {
  applyLevelResult, decodeProgress, encodeProgress, levelState, newProgress,
  nextTitle, normalizeProgress, starsFor, titleFor, worldState, xpFor,
} from '../src/store/progress.js'

const rani = () => newProgress({ name: 'Rani', avatar: 3, track: 'beginner', lang: 'id', classCode: 'NET101-A' })

describe('stars and XP', () => {
  it.each([
    [0.59, 0, 0], [0.6, 0, 1], [0.79, 0, 1],
    [0.8, 1, 2], [0.94, 3, 2], [0.8, 0, 3], [0.95, 3, 3], [1, 0, 3],
  ])('score %s with %s hints gives %s stars', (score, hints, stars) => {
    expect(starsFor(score, hints)).toBe(stars)
  })
  it('does not lose a star to floating point', () => expect(starsFor(0.95 - 1e-12, 1)).toBe(3))
  it('charges 10 XP per hint and never goes negative', () => {
    expect(xpFor(3, 0)).toBe(120)
    expect(xpFor(3, 3)).toBe(90)
    expect(xpFor(0, 3)).toBe(0)
  })
})

describe('applyLevelResult', () => {
  const play = (p, score, hintsUsed = 0) => applyLevelResult(p, 'L01', { score: score * 100, maxScore: 100, hintsUsed }, '2026-12-22')

  it('counts only the best result, so replays cannot farm XP', () => {
    let r = play(rani(), 0.7)
    expect([r.stars, r.xpGained, r.progress.xp]).toEqual([1, 50, 50])
    r = play(r.progress, 1)
    expect([r.xpGained, r.progress.xp]).toEqual([70, 120])
    r = play(r.progress, 1)
    expect([r.xpGained, r.progress.xp]).toEqual([0, 120])
    r = play(r.progress, 0.2)
    expect(r.progress.levels.L01).toMatchObject({ bestScore: 1, stars: 3, attempts: 4, lastPlayed: '2026-12-22' })
  })
  it('records domain mastery from best scores', () => {
    expect(play(rani(), 0.9).progress.domainMastery).toEqual({ SAF: 0.9 })
  })
  it('does not mutate the previous progress', () => {
    const p = rani(); const before = structuredClone(p)
    play(p, 1)
    expect(p).toEqual(before)
  })
})

describe('career ladder', () => {
  it.each([[0, 'intern'], [599, 'intern'], [600, 'junior'], [1800, 'technician'], [7500, 'engineer'], [9000, 'engineer']])('%s XP is %s', (xp, id) => {
    expect(titleFor(xp).id).toBe(id)
  })
  it('knows the next title', () => {
    expect(nextTitle(0)).toMatchObject({ id: 'junior', xp: 600 })
    expect(nextTitle(7500)).toBeNull()
  })
})

describe('unlocking', () => {
  it('opens built levels and never locks them behind unbuilt ones', () => {
    const p = rani()
    expect(levelState(p, 'L01')).toBe('open')
    expect(levelState(p, 'L02')).toBe('soon')
    expect(levelState(p, 'L15')).toBe('open')
    expect(levelState(p, 'BOSS1')).toBe('soon')
  })
  it('locks a built level until the built one before it has a star', () => {
    const built = new Set(['L01', 'L03'])
    expect(levelState(rani(), 'L03', built)).toBe('locked')
    const p = applyLevelResult(rani(), 'L01', { score: 6, maxScore: 10, hintsUsed: 0 }, '2026-12-22').progress
    expect(levelState(p, 'L03', built)).toBe('open')
    expect(levelState(p, 'L01', built)).toBe('done')
  })
  it('reports world states', () => {
    expect([1, 2, 3, 4, 5, 8].map(w => worldState(rani(), w).state)).toEqual(['open', 'open', 'open', 'open', 'soon', 'soon'])
  })
})

describe('export and import', () => {
  it('round-trips, including names outside ASCII', () => {
    const p = { ...rani(), xp: 120 }
    p.profile.name = 'Zoë 李 🙂'
    expect(decodeProgress(encodeProgress(p))).toEqual(normalizeProgress(p))
  })
  it('accepts a code that a chat app wrapped over several lines', () => {
    const code = encodeProgress(rani())
    expect(decodeProgress(` ${code.slice(0, 40)}\n${code.slice(40)} \n`).profile.name).toBe('Rani')
  })
  it.each(['', 'hello', 'e30=', btoa('{"version":99,"profile":{"name":"x"}}'), btoa('null')])('rejects %j', code => {
    expect(decodeProgress(code)).toBeNull()
  })
  it('cleans up damaged or edited values', () => {
    const p = normalizeProgress({
      version: 1, profile: { name: 'A'.repeat(99), avatar: 77, track: 'nope', lang: 'fr' }, xp: 'lots',
      levels: { L01: { bestScore: 9, stars: 12, bestXp: 5000, attempts: -4 }, HACK: { stars: 3 } },
    })
    expect(p.profile).toEqual({ name: 'A'.repeat(24), avatar: 0, track: 'beginner', lang: 'en', classCode: '' })
    expect(p.levels).toEqual({ L01: { bestScore: 1, stars: 3, bestXp: 120, attempts: 1, lastPlayed: '' } })
    expect(p.xp).toBe(120)
  })
})
