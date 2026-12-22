import { describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { engines } from '../src/engines/index.js'
import { isCorrect } from '../src/engines/Quiz.jsx'
import { getConfig, getPool } from '../src/content/registry.js'

const click = name => userEvent.click(screen.getByRole('button', { name }))
const mount = (code, config, hintsLeft = 3) => {
  const onComplete = vi.fn()
  const Engine = engines[code]
  render(<Engine config={config} hintsLeft={hintsLeft} onComplete={onComplete} />)
  return onComplete
}

describe('QZ', () => {
  const pool = getPool('q_L01')
  const [mcq, , tf, multi, , , short] = pool

  it('matches short answers ignoring case and spaces', () => {
    expect(isCorrect(short, '  ELIMI nation ')).toBe(true)
    expect(isCorrect(short, 'eliminasi')).toBe(true)
    expect(isCorrect(short, 'ppe')).toBe(false)
  })
  it('needs every right option and no wrong one in multi', () => {
    expect(isCorrect(multi, [1, 0])).toBe(true)
    expect(isCorrect(multi, [0])).toBe(false)
    expect(isCorrect(multi, [0, 1, 2])).toBe(false)
  })
  it('grades, explains, and reports', async () => {
    const done = mount('QZ', { questions: [mcq, tf, multi, short] })
    await userEvent.click(screen.getByRole('radio', { name: mcq.options[1].en }))
    await click('Check answer')
    expect(screen.getByText(mcq.optionExplain[1].en)).toBeTruthy()
    expect(screen.getByText(mcq.explain.en)).toBeTruthy()
    await click('Next question')
    await userEvent.click(screen.getByRole('radio', { name: 'False' }))
    await click('Check answer')
    await click('Next question')
    await userEvent.click(screen.getByRole('checkbox', { name: multi.options[0].en }))
    await userEvent.click(screen.getByRole('checkbox', { name: multi.options[1].en }))
    await click(/Use a hint/)
    expect(screen.getByText(multi.hint.en)).toBeTruthy()
    await click('Check answer')
    await click('Next question')
    await userEvent.type(screen.getByLabelText('Your answer'), 'Elimination{Enter}')
    expect(screen.getByText('Correct')).toBeTruthy()
    await click('Finish')
    expect(done).toHaveBeenCalledOnce()
    expect(done.mock.calls[0][0]).toMatchObject({ score: 3, maxScore: 4, hintsUsed: 1, mistakes: [{ id: mcq.id, given: [mcq.options[1]], correct: [mcq.options[0]] }] })
    expect(done.mock.calls[0][0].timeMs).toBeGreaterThanOrEqual(0)
  })
  it('offers no hint when none are left', () => {
    mount('QZ', { questions: [mcq] }, 0)
    expect(screen.queryByRole('button', { name: /hint/i })).toBeNull()
  })
})

describe('DD', () => {
  it('scores only first placements and lets the player try again', async () => {
    const config = getConfig('dd_osi')
    const done = mount('DD', config)
    const label = id => new RegExp(`^${config.targets.find(x => x.id === id).text.en}`)
    let missed
    for (let n = 0; n < config.items.length; n++) {
      const text = screen.getByTestId('dd-card').textContent
      const item = config.items.find(i => i.text.en === text)
      if (n === 0) {
        missed = item
        const wrong = config.targets.find(x => x.id !== item.target)
        await click(label(wrong.id))
        await click(label(wrong.id))
        expect(screen.getByText('Not quite')).toBeTruthy()
      }
      await click(label(item.target))
    }
    await click('Continue')
    const r = done.mock.calls[0][0]
    expect(r).toMatchObject({ score: 8, maxScore: 9, hintsUsed: 0 })
    expect(r.mistakes.map(m => m.id)).toEqual([missed.id])
  })
})

describe('SQ', () => {
  const config = getConfig('sq_controls')
  const tray = () => within(screen.getByRole('group', { name: 'Items to place' }))
  const place = async ids => {
    for (const id of ids) await userEvent.click(tray().getByRole('button', { name: config.items.find(i => i.id === id).text.en }))
  }
  it('scores the first check, then lets the player finish', async () => {
    const done = mount('SQ', config)
    expect(screen.getByRole('button', { name: 'Left to place: 5' }).disabled).toBe(true)
    await place(['substitution', 'elimination', 'engineering', 'administrative', 'ppe'])
    await click('Check the order')
    expect(screen.getByText(/3 of 5 in the right slot/)).toBeTruthy()
    await place(['elimination', 'substitution'])
    await click('Check the order')
    await click('Continue')
    const r = done.mock.calls[0][0]
    expect(r).toMatchObject({ score: 3, maxScore: 5 })
    expect(r.mistakes.map(m => m.id).sort()).toEqual(['elimination', 'substitution'])
  })
  it('takes an item back when its slot is tapped', async () => {
    mount('SQ', config)
    await place(['ppe'])
    await click(/^Slot 1: Personal protective/)
    expect(tray().getAllByRole('button')).toHaveLength(5)
  })
  it('keeps using hints until they run out', async () => {
    mount('SQ', config, 1)
    await click(/Use a hint/)
    expect(screen.getByRole('button', { name: /hint/i }).disabled).toBe(true)
  })
})
