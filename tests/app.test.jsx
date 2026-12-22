import { beforeEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../src/App.jsx'
import { GameStore } from '../src/store/GameStore.jsx'
import { builtLevels, getConfig, getEntry, getLevel, getPool } from '../src/content/registry.js'
import { encodeProgress, newProgress } from '../src/store/progress.js'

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
  async quiz(pool, count) {
    for (let n = 0; n < count; n++) {
      const q = pool.find(x => en(x.text) === document.getElementById('qz-text').textContent)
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
    await onboard()
    await click(new RegExp(`World ${level.world}:`))
    await click(new RegExp(`^${id}`))
    for (let i = 1; i < level.cards.length; i++) await click('Next card')
    await click('Start the challenge')
    for (const s of level.stages) {
      await solve[s.engine](getConfig(s.config))
      await click('Continue')
    }
    await solve.quiz(getPool(level.quizPool), level.quizCount)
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
