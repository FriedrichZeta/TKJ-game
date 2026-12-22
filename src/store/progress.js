// Pure game rules: scoring, unlocking, and the saved-progress format.
import { builtLevels, getEntry, getWorld, worldOf } from '../content/registry.js'

export const MAX_HINTS = 3
export const HINT_COST = 10
export const NAME_MAX = 24
export const AVATARS = 6
export const TRACKS = ['beginner', 'intermediate', 'advanced']
const STAR_XP = [0, 50, 80, 120]

export const TITLES = [
  { id: 'intern', xp: 0 },
  { id: 'junior', xp: 600 },
  { id: 'technician', xp: 1800 },
  { id: 'senior', xp: 3500 },
  { id: 'admin', xp: 5500 },
  { id: 'engineer', xp: 7500 },
]

/** 3 stars need 95%, or 80% without hints: skipping hints alone is not enough. */
export function starsFor(score, hintsUsed) {
  const pct = Math.round(score * 1000) / 10
  if (pct >= 95 || (pct >= 80 && hintsUsed === 0)) return 3
  if (pct >= 80) return 2
  return pct >= 60 ? 1 : 0
}

export const xpFor = (stars, hintsUsed) => Math.max(0, STAR_XP[stars] - (stars ? hintsUsed * HINT_COST : 0))
export const titleFor = xp => TITLES.findLast(t => xp >= t.xp)
export const nextTitle = xp => TITLES.find(t => xp < t.xp) ?? null

/** Local calendar date, YYYY-MM-DD. */
export function today(d = new Date()) {
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-')
}

export function newProgress(profile) {
  return {
    version: 1,
    profile,
    xp: 0,
    streak: { count: 0, lastDate: '' },
    levels: {},
    domainMastery: {},
    badges: [],
    reviewQueue: [],
  }
}

function masteryFrom(levels) {
  const scores = {}
  for (const [id, l] of Object.entries(levels)) {
    for (const d of getEntry(id).domains) (scores[d] ??= []).push(l.bestScore)
  }
  return Object.fromEntries(Object.entries(scores).map(([d, s]) => [d, s.reduce((a, b) => a + b, 0) / s.length]))
}

export function applyLevelResult(progress, levelId, { score, maxScore, hintsUsed }, date = today()) {
  const ratio = maxScore ? score / maxScore : 0
  const stars = starsFor(ratio, hintsUsed)
  const xp = xpFor(stars, hintsUsed)
  const old = progress.levels[levelId]
  const xpGained = Math.max(0, xp - (old?.bestXp ?? 0))
  const levels = {
    ...progress.levels,
    [levelId]: {
      bestScore: Math.max(ratio, old?.bestScore ?? 0),
      stars: Math.max(stars, old?.stars ?? 0),
      bestXp: Math.max(xp, old?.bestXp ?? 0),
      attempts: (old?.attempts ?? 0) + 1,
      lastPlayed: date,
    },
  }
  return {
    stars,
    ratio,
    xpGained,
    progress: { ...progress, xp: progress.xp + xpGained, levels, domainMastery: masteryFrom(levels) },
  }
}

const starsOf = (progress, id) => progress.levels[id]?.stars ?? 0

/** 'soon' (not built), 'locked', 'open', or 'done'. Unbuilt levels never block the ones after them. */
export function levelState(progress, levelId, built = builtLevels) {
  if (!built.has(levelId)) return 'soon'
  if (starsOf(progress, levelId)) return 'done'
  const ids = worldOf(levelId).levels.map(l => l.id)
  const before = ids.slice(0, ids.indexOf(levelId)).filter(id => built.has(id))
  const needed = levelId.startsWith('BOSS') ? before : before.slice(-1)
  return needed.every(id => starsOf(progress, id)) ? 'open' : 'locked'
}

export function worldState(progress, worldId) {
  const ids = getWorld(worldId).levels.map(l => l.id)
  const built = ids.filter(id => builtLevels.has(id))
  const stars = ids.reduce((n, id) => n + starsOf(progress, id), 0)
  const state = !built.length ? 'soon' : ids.every(id => starsOf(progress, id)) ? 'done' : 'open'
  return { state, stars, maxStars: built.length * 3, built: built.length, total: ids.length }
}

const clamp = (v, lo, hi, fallback) => Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : fallback
const isDate = v => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v)

/** Turns untrusted data (a saved file or a pasted code) into valid progress, or null. */
export function normalizeProgress(raw) {
  if (raw?.version !== 1 || typeof raw.profile?.name !== 'string' || !raw.profile.name.trim()) return null
  const p = raw.profile
  const levels = {}
  for (const [id, l] of Object.entries(raw.levels ?? {})) {
    if (!getEntry(id) || !l || typeof l !== 'object') continue
    const stars = Math.round(clamp(l.stars, 0, 3, 0))
    levels[id] = {
      bestScore: clamp(l.bestScore, 0, 1, 0),
      stars,
      bestXp: Math.round(clamp(l.bestXp, 0, STAR_XP[stars], STAR_XP[stars])),
      attempts: Math.round(clamp(l.attempts, 1, 9999, 1)),
      lastPlayed: isDate(l.lastPlayed) ? l.lastPlayed : '',
    }
  }
  const levelXp = Object.values(levels).reduce((n, l) => n + l.bestXp, 0)
  return {
    version: 1,
    profile: {
      name: Array.from(p.name.trim()).slice(0, NAME_MAX).join(''),
      avatar: Number.isInteger(p.avatar) && p.avatar >= 0 && p.avatar < AVATARS ? p.avatar : 0,
      track: TRACKS.includes(p.track) ? p.track : 'beginner',
      lang: p.lang === 'id' ? 'id' : 'en',
      classCode: typeof p.classCode === 'string' ? p.classCode.trim().slice(0, 20) : '',
    },
    xp: Math.round(clamp(raw.xp, levelXp, 99999, levelXp)),
    streak: {
      count: Math.round(clamp(raw.streak?.count, 0, 9999, 0)),
      lastDate: isDate(raw.streak?.lastDate) ? raw.streak.lastDate : '',
    },
    levels,
    domainMastery: masteryFrom(levels),
    badges: Array.isArray(raw.badges) ? raw.badges.filter(b => typeof b === 'string').slice(0, 50) : [],
    reviewQueue: Array.isArray(raw.reviewQueue) ? raw.reviewQueue.filter(r => typeof r?.q === 'string').slice(0, 500) : [],
  }
}

export function encodeProgress(progress) {
  const bytes = new TextEncoder().encode(JSON.stringify(progress))
  return btoa(Array.from(bytes, b => String.fromCharCode(b)).join(''))
}

export function decodeProgress(code) {
  try {
    const bytes = Uint8Array.from(atob(code.replace(/\s+/g, '')), c => c.charCodeAt(0))
    return normalizeProgress(JSON.parse(new TextDecoder().decode(bytes)))
  } catch {
    return null
  }
}
