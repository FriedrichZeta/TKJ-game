/** Whole number from lo to hi, both included. */
export const int = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1))
export const pick = (rng, list) => list[int(rng, 0, list.length - 1)]

/**
 * Builds a multiple-choice question from [value, explanation] pairs; the first
 * is the right answer. Repeated values are dropped, then the first four kept.
 */
export function choices([right, ...rest]) {
  const seen = new Set([right[0]])
  const wrong = rest.filter(([v]) => !seen.has(v) && seen.add(v)).slice(0, 3)
  return {
    type: 'mcq',
    options: [right[0], ...wrong.map(([v]) => v)],
    answer: [0],
    explain: right[1],
    optionExplain: Object.fromEntries(wrong.map(([, why], i) => [i + 1, why])),
  }
}
