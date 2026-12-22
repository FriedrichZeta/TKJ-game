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
import { ActionBar, BackButton, Button, Sheet, Title, cx } from '../ui/index.jsx'

const PRETEST = 3
const PASS = 2

function Cards({ cards, read, onLast, onStart }) {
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
    <>
      <section aria-label={t('brief.cards')}>
        <div ref={track} onScroll={onScroll} className="-mx-4 flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] sm:-mx-8">
          {cards.map((c, i) => {
            const Art = cardArt[c.svg]
            return (
              <article key={i} inert={i !== index} className="w-full min-w-0 flex-none snap-start px-4 pb-6 sm:px-8 md:grid md:grid-cols-2 md:items-center md:gap-8" aria-label={t('brief.card', { n: i + 1, total })}>
                <div className="scene rounded-2xl bg-night p-3"><div className="mx-auto max-w-md"><Art tr={tr} /></div></div>
                <div className="mt-5 md:mt-0">
                  <h2 className="text-[1.375rem] font-bold leading-tight">{tr(c.title)}</h2>
                  <p className="mt-2">{tr(c.body)}</p>
                  <p className="mt-4 rounded-xl bg-panel p-3.5"><span className="font-semibold">{t('brief.example')}</span> {tr(c.example)}</p>
                </div>
              </article>
            )
          })}
        </div>
      </section>
      <ActionBar>
        <button type="button" className="btn-icon bg-panel disabled:invisible" disabled={index === 0} onClick={() => show(index - 1)} aria-label={t('brief.prev')} title={t('brief.prev')}><ChevronLeft aria-hidden /></button>
        <p aria-live="polite" className="grow">
          <span className="sr-only">{t('brief.card', { n: index + 1, total })}</span>
          <span aria-hidden className="flex justify-center gap-1.5">{cards.map((_, i) => <span key={i} className={cx('size-2 rounded-full', i === index ? 'bg-ink' : 'bg-line')} />)}</span>
        </p>
        {index < total - 1 && (read
          ? <button type="button" className="btn-icon bg-panel" onClick={() => show(index + 1)} aria-label={t('brief.next')} title={t('brief.next')}><ChevronRight aria-hidden /></button>
          : <Button onClick={() => show(index + 1)}>{t('brief.next')} <ChevronRight size={20} aria-hidden /></Button>)}
        {read && <Button onClick={onStart}>{t('brief.start')}</Button>}
      </ActionBar>
    </>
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

  const pretesting = mode === 'pretest'
  return (
    <>
      <header ref={heading} className="band max-w-4xl pb-6 pt-3 md:pt-8">
        <div className="-ml-2 flex items-center gap-2">
          <BackButton onClick={() => (pretesting ? change('cards') : go({ name: 'world', worldId: world }))} />
          <Title size="text-2xl leading-tight">{pretesting ? t('brief.pretestTitle') : tr(getEntry(levelId).title)}</Title>
        </div>

        {mode === 'cards' && (
          <div className="mt-4 grid grid-cols-[4rem_1fr] items-center gap-x-4 gap-y-3 md:grid-cols-[6rem_1fr] md:items-start">
            <Avatar mira className="w-full md:row-span-2" />
            <p className="leading-snug"><span className="text-mute">{t('brief.from')}</span><br /><span className="font-semibold md:text-lg"><span className="sr-only">{t('brief.mission')}: </span>{tr(level.mission)}</span></p>
            <div className="col-span-2 max-w-prose md:col-span-1">
              <p className="text-mute">{tr(level.briefing)}</p>
              {!read && <button type="button" className="btn-link mt-1" onClick={() => change('pretest')}>{t('brief.pretest')}</button>}
            </div>
          </div>
        )}
        {(mode === 'passed' || mode === 'failed') && (
          <div className="pop mt-4 max-w-prose">
            <h2 className={cx('text-xl font-bold', mode === 'passed' ? 'text-ok' : 'text-hint')}>{t(`brief.${mode}`)}</h2>
            <p className="mt-1">{t(`brief.${mode}Text`, { n: score, total: PRETEST })}</p>
            {mode === 'passed' && (
              <div className="mt-5 flex flex-wrap gap-3">
                <Button onClick={start}>{t('brief.start')}</Button>
                <Button kind="second" onClick={() => change('cards')}>{t('brief.read')}</Button>
              </div>
            )}
          </div>
        )}
      </header>

      {pretesting && <Sheet bar><Quiz config={{ questions: pretest }} onComplete={r => { setScore(r.score); change(r.score >= PASS ? 'passed' : 'failed') }} /></Sheet>}
      {(mode === 'cards' || mode === 'failed') && <Sheet bar className="max-w-4xl"><Cards cards={level.cards} read={read} onLast={onLast} onStart={start} /></Sheet>}
    </>
  )
}
