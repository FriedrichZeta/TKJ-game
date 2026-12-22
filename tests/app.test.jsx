import { beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../src/App.jsx'
import { GameStore } from '../src/store/GameStore.jsx'
import { builtLevels, getConfig, getEntry, getLevel } from '../src/content/registry.js'
import { STANDARDS, WIRES } from '../src/content/cabling.js'
import { encodeProgress, newProgress } from '../src/store/progress.js'

// Remember what the generators produce, so the playthrough knows the answers.
// tests/generators.test.js checks separately that those answers are right.
const made = vi.hoisted(() => ({ problems: [], questions: [] }))
vi.mock('../src/generators/index.js', async original => {
  const real = await original()
  const keep = f => (...args) => { const p = f(...args); made.problems.push(p); return p }
  return {
    ...real,
    problems: Object.fromEntries(Object.entries(real.problems).map(([k, f]) => [k, keep(f)])),
    resolveQuestion: q => { const r = real.resolveQuestion(q); made.questions.push(r); return r },
  }
})

const start = () => render(<GameStore><App /></GameStore>)
const click = async name => userEvent.click(await screen.findByRole('button', { name }))
const en = v => (typeof v === 'string' ? v : v.en)

async function onboard() {
  start()
  await click('Start as an intern')
  await userEvent.type(screen.getByLabelText('Nickname'), 'Rani')
  await click('Enter the campus')
}

const solve = {
  async SQ(c) {
    const tray = screen.getByRole('group', { name: 'Items to place' })
    for (const i of c.items) await userEvent.click(within(tray).getByRole('button', { name: en(i.text) }))
    await click('Check the order')
  },
  async DD(c) {
    for (let n = 0; n < c.items.length; n++) {
      const item = c.items.find(i => en(i.text) === screen.getByTestId('dd-card').textContent)
      await userEvent.click(document.querySelector(`[data-drop="${item.target}"]`))
    }
  },
  async CR(c) {
    const tray = screen.getByRole('group', { name: 'Wires to place' })
    for (const id of STANDARDS[c.standard]) await userEvent.click(within(tray).getByRole('button', { name: WIRES[id].text.en }))
    await click('Crimp and test')
  },
  async CA(c) {
    for (let n = 0; n < c.rounds.length; n++) {
      const p = made.problems.findLast(x => x.text.en === document.getElementById('ca-text').textContent)
      if (p.board) {
        const bits = [...p.fields[0].answer.replace(' ', '')]
        for (const [i, b] of bits.entries()) if (b === '1') await userEvent.click(screen.getByRole('button', { name: `Bit worth ${2 ** (7 - i)}` }))
      } else for (const f of p.fields) await userEvent.type(screen.getByLabelText(f.label.en), f.answer)
      await click('Check answer')
      if (n + 1 < c.rounds.length) await click('Next problem')
    }
  },
  async quiz(count) {
    for (let n = 0; n < count; n++) {
      const q = made.questions.findLast(x => en(x.text) === document.getElementById('qz-text').textContent)
      if (q.type === 'short') await userEvent.type(screen.getByLabelText('Your answer'), q.answer[0])
      else if (q.type === 'tf') await userEvent.click(screen.getByRole('radio', { name: q.answer ? 'True' : 'False' }))
      else for (const a of q.answer) await userEvent.click(screen.getByLabelText(en(q.options[a])))
      await click('Check answer')
      await click(n + 1 < count ? 'Next question' : 'Finish')
    }
  },
}

beforeEach(() => window.history.replaceState(null, ''))

describe('the game', () => {
  it.each([...builtLevels])('%s can be played to 3 stars, and the result survives a reload', async id => {
    const level = getLevel(id)
    // Give the level before it one star, so this one is unlocked.
    const before = [...builtLevels].filter(x => getLevel(x).world === level.world && x < id)
    const levels = Object.fromEntries(before.map(x => [x, { bestScore: 0.6, stars: 1, bestXp: 0, attempts: 1, lastPlayed: '' }]))
    localStorage.setItem('netquest.progress', JSON.stringify({ ...newProgress({ name: 'Rani', avatar: 0, track: 'beginner', lang: 'en' }), levels }))
    start()
    await click('Continue as Rani')
    await click(new RegExp(`World ${level.world}:`))
    await click(new RegExp(`^${id}`))
    for (let i = 1; i < level.cards.length; i++) await click('Next card')
    await click('Start the challenge')
    for (const s of level.stages) {
      await solve[s.engine](getConfig(s.config))
      await click('Continue')
    }
    await solve.quiz(level.quizCount)
    expect(screen.getByText('Mission complete')).toBeTruthy()
    expect(screen.getByText('+120')).toBeTruthy()

    cleanup()
    start()
    await click('Continue as Rani')
    expect(screen.getByText('120 XP')).toBeTruthy()
    await click(new RegExp(`World ${level.world}:`))
    expect(screen.getByRole('button', { name: new RegExp(en(getEntry(id).title)) }).textContent).toContain('Best score 100%')
  }, 20000)

  it('asks for a nickname before saving', async () => {
    start()
    await click('Start as an intern')
    await click('Enter the campus')
    expect(screen.getByText(/Type a nickname/)).toBeTruthy()
  })

  it('switches language anywhere and remembers it', async () => {
    await onboard()
    await click('Profile')
    await click('Indonesia')
    expect(screen.getByRole('heading', { name: 'Ekspor progres' })).toBeTruthy()
    cleanup()
    start()
    expect(await screen.findByRole('button', { name: 'Lanjutkan sebagai Rani' })).toBeTruthy()
  })

  it('imports a code on a new device and rejects a broken one', async () => {
    start()
    await click('I have a progress code')
    const box = screen.getByLabelText('Progress code')
    await userEvent.type(box, 'broken')
    await click('Check code')
    expect(screen.getByText(/can’t be read/)).toBeTruthy()
    await userEvent.clear(box)
    await userEvent.type(box, encodeProgress({ ...newProgress({ name: 'Diego', avatar: 2, track: 'beginner', lang: 'en' }), xp: 640 }))
    await click('Check code')
    await click('Use this progress')
    expect(screen.getByText('Junior IT Technician')).toBeTruthy()
  })
})
