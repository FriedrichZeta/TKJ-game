import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Avatar from '../art/Avatar.jsx'
import { cardArt } from '../art/cardArt.jsx'
import { getEntry, getLevel, getPool } from '../content/registry.js'
import { resolveQuestion } from '../generators/index.js'
import Quiz from '../engines/Quiz.jsx'
import { shuffle } from '../engines/shared.jsx'
import { useI18n } from '../i18n/index.jsx'
import { useGame } from '../store/GameStore.jsx'
import { BackButton, Button, Title, cx } from '../ui/index.jsx'

const PRETEST = 3
const PASS = 2

function Cards({ cards, onLast }) {
  const { t, tr } = useI18n()
  const [index, setIndex] = useState(0)
  const track = useRef(null)
  const total = cards.length

  const show = i => {
    const el = track.current
    // Jump: a smooth scroll can be cancelled halfway and leave two half cards showing.
    el.scrollTo?.({ left: i * el.clientWidth, behavior: 'instant' })
    setIndex(i)
  }
  // Read the position only once scrolling settles: mid-scroll values would undo a button press.
  const settle = useRef(0)
  useEffect(() => () => clearTimeout(settle.current), [])
  const onScroll = e => {
    const el = e.currentTarget
    clearTimeout(settle.current)
    settle.current = setTimeout(() => {
      if (el.clientWidth) setIndex(Math.min(total - 1, Math.round(el.scrollLeft / el.clientWidth)))
    }, 120)
  }
  useEffect(() => { if (index === total - 1) onLast() }, [index, total, onLast])

  return (
    <section aria-label={t('brief.cards')} className="mt-5">
      <div ref={track} onScroll={onScroll} className="flex snap-x snap-mandatory overflow-x-auto rounded-2xl [scrollbar-width:none]">
        {cards.map((c, i) => {
          const Art = cardArt[c.svg]
          return (
            <article key={i} inert={i !== index} className="w-full min-w-0 flex-none snap-start bg-ink text-night" aria-label={t('brief.card', { n: i + 1, total })}>
              <div className="bg-night px-3 pb-2 pt-3"><div className="mx-auto max-w-md"><Art tr={tr} /></div></div>
              <div className="p-4 sm:p-6">
                <h2 className="text-xl font-extrabold leading-tight">{tr(c.title)}</h2>
                <p className="mt-2">{tr(c.body)}</p>
                <p className="mt-3 rounded-xl bg-[#dde7fb] p-3"><b>{t('brief.example')}</b> {tr(c.example)}</p>
              </div>
            </article>
          )
        })}
      </div>
      <div className="mt-3 flex items-center justify-between">
        <button type="button" className="btn-icon" disabled={index === 0} onClick={() => show(index - 1)} aria-label={t('brief.prev')}><ChevronLeft aria-hidden /></button>
        <p aria-live="polite" className="font-bold">{t('brief.card', { n: index + 1, total })}</p>
        <button type="button" className="btn-icon" disabled={index === total - 1} onClick={() => show(index + 1)} aria-label={t('brief.next')}><ChevronRight aria-hidden /></button>
      </div>
    </section>
  )
}

export default function Briefing({ route, go }) {
  const { t, tr } = useI18n()
  const { progress } = useGame()
  const { levelId } = route
  const level = getLevel(levelId)
  const [mode, setMode] = useState('cards') // cards | pretest | passed | failed
  const [score, setScore] = useState(0)
  const [pretest] = useState(() => shuffle(getPool(level.quizPool)).slice(0, PRETEST).map(q => resolveQuestion(q)))
  const [read, setRead] = useState(!!progress.levels[levelId]?.stars)
  const onLast = useRef(() => setRead(true)).current
  const world = level.world

  const heading = useRef(null)
  const change = m => { setMode(m); window.scrollTo(0, 0); heading.current.querySelector('h1').focus({ preventScroll: true }) }
  const start = () => go({ name: 'arena', levelId, run: Date.now(), skip: mode === 'passed' ? pretest.map(q => q.id) : [] })

  return (
    <div className="mx-auto max-w-2xl py-4">
      <div ref={heading} className="flex items-center gap-3">
        <BackButton onClick={() => (mode === 'pretest' ? change('cards') : go({ name: 'world', worldId: world }))} />
        <Title>{mode === 'pretest' ? t('brief.pretestTitle') : tr(getEntry(levelId).title)}</Title>
      </div>

      {mode === 'pretest' ? (
        <div className="mt-5">
          <Quiz config={{ questions: pretest }} onComplete={r => { setScore(r.score); change(r.score >= PASS ? 'passed' : 'failed') }} />
        </div>
      ) : (
        <>
          {mode === 'cards' ? (
            <div className="mt-4 grid grid-cols-[3.5rem_1fr] sm:grid-cols-[4.5rem_1fr] items-start gap-3">
              <Avatar mira className="w-full" />
              <div className="rounded-2xl rounded-tl-none bg-panel p-4">
                <p className="font-bold text-cable">{t('brief.from')}</p>
                <p>{tr(level.briefing)}</p>
                <p className="mt-2"><b>{t('brief.mission')}:</b> {tr(level.mission)}</p>
              </div>
            </div>
          ) : (
            <div className={cx('pop mt-4 rounded-2xl border-2 bg-night p-4', mode === 'passed' ? 'border-ok' : 'border-hint')}>
              <h2 className="text-lg font-extrabold">{t(`brief.${mode}`)}</h2>
              <p>{t(`brief.${mode}Text`, { n: score, total: PRETEST })}</p>
            </div>
          )}

          {mode !== 'passed' && <Cards cards={level.cards} onLast={onLast} />}
          <div className="mt-5 grid gap-3">
            {(read || mode === 'passed') && <Button onClick={start}>{t('brief.start')}</Button>}
            {!read && mode === 'cards' && <Button kind="second" onClick={() => change('pretest')}>{t('brief.pretest')}</Button>}
            {mode === 'passed' && <Button kind="second" onClick={() => change('cards')}>{t('brief.read')}</Button>}
          </div>
        </>
      )}
    </div>
  )
}
