import { useRef, useState } from 'react'
import { Check, X } from 'lucide-react'
import { problems } from '../generators/index.js'
import { matches } from '../generators/match.js'
import { useI18n } from '../i18n/index.jsx'
import { Button, Feedback, cx } from '../ui/index.jsx'
import { EngineFooter, useElapsed } from './shared.jsx'

const WEIGHTS = [128, 64, 32, 16, 8, 4, 2, 1]
const KEYPAD = { ip: 'decimal', int: 'numeric', bin: 'numeric', oct: 'numeric', hex: 'text' }

/** Eight switches. Two rows of four on phones, which also shows the hexadecimal halves. */
function BitBoard({ value, onChange, disabled, answer }) {
  const { t } = useI18n()
  const on = [...value]
  return (
    <div role="group" aria-label={t('ca.board')} className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-8">
      {WEIGHTS.map((w, i) => {
        const lit = on[i] === '1'
        const wrong = answer && answer[i] !== on[i]
        return (
          <button
            key={w} type="button" aria-pressed={lit} aria-label={t('ca.bit', { n: w })} disabled={disabled}
            onClick={() => onChange(on.map((b, j) => (j === i ? (lit ? '0' : '1') : b)).join(''))}
            className={cx('grid min-h-20 place-items-center rounded-2xl border-2 py-2', lit ? 'border-ink bg-ink text-paper' : 'border-line bg-panel', wrong && 'outline-3 outline-offset-2 outline-bad')}
          >
            <span className="text-3xl font-bold tabular-nums leading-none">{lit ? 1 : 0}</span>
            <span className={lit ? undefined : 'text-mute'}>{w}</span>
          </button>
        )
      })}
    </div>
  )
}

/**
 * CA engine. config: {prompt, rounds: [{generator, params}], hints: []}.
 * Every play gets new numbers. One point per answer field, one try per problem.
 */
export default function Calculator({ config, hintsLeft = 0, onComplete }) {
  const { t, tr } = useI18n()
  const elapsed = useElapsed()
  const [list] = useState(() => config.rounds.map(r => problems[r.generator](r.params)))
  const blank = p => (p.board === 'bits' ? { value: '00000000' } : {})
  const [index, setIndex] = useState(0)
  const [values, setValues] = useState(() => blank(list[0]))
  const [checked, setChecked] = useState(false)
  const [hinted, setHinted] = useState(() => new Set())
  const [mistakes, setMistakes] = useState([])
  const [score, setScore] = useState(0)
  const form = useRef(null)

  const p = list[index]
  const maxScore = list.reduce((n, x) => n + x.fields.length, 0)
  const isRight = f => matches(f.kind, values[f.key] ?? '', f.answer)
  const right = p.fields.filter(isRight).length
  const ok = right === p.fields.length
  const set = (key, v) => setValues(old => ({ ...old, [key]: v }))

  function submit(e) {
    e.preventDefault()
    if (!checked) {
      const empty = p.fields.find(f => !values[f.key]?.trim())
      if (empty) return form.current.elements[empty.key].focus()
      setChecked(true)
      setScore(score + right)
      if (!ok) {
        const wrong = p.fields.filter(f => !isRight(f))
        const say = (f, v) => (p.fields.length === 1 ? v : { en: `${f.label.en} ${v}`, id: `${f.label.id} ${v}` })
        setMistakes(m => [...m, {
          id: `${p.kind}-${index}`, prompt: p.text, given: wrong.map(f => say(f, values[f.key].trim())), correct: wrong.map(f => say(f, f.answer)),
          explain: { en: p.steps.map(s => s.en).join(' '), id: p.steps.map(s => s.id).join(' ') },
        }])
      }
    } else if (index + 1 < list.length) {
      setIndex(index + 1)
      setValues(blank(list[index + 1]))
      setChecked(false)
      window.scrollTo(0, 0)
    } else {
      onComplete({ score, maxScore, mistakes, hintsUsed: hinted.size, timeMs: elapsed() })
    }
  }

  return (
    <form ref={form} onSubmit={submit} data-kind={p.kind} noValidate className="flex grow flex-col">
      <p className="text-mute">{tr(config.prompt)} {t('ca.count', { n: index + 1, total: list.length })}</p>
      <h2 id="ca-text" className="mt-1 text-[1.375rem] font-bold leading-tight">{tr(p.text)}</h2>

      {p.board === 'bits' ? (
        <BitBoard value={values.value} onChange={v => set('value', v)} disabled={checked} answer={checked && p.fields[0].answer.replace(' ', '')} />
      ) : (
        <div className="mt-5 grid gap-2.5" key={index}>
          {p.fields.map(f => {
            const good = checked && isRight(f)
            const bad = checked && !good
            return (
              <div key={f.key} className="grid grid-cols-[7rem_minmax(0,1fr)] items-center gap-x-2 sm:grid-cols-[10rem_minmax(0,1fr)]">
                <label htmlFor={`ca-${f.key}`} className="font-semibold leading-tight">{tr(f.label)}</label>
                <div className="relative">
                  <input
                    id={`ca-${f.key}`} name={f.key} className={cx('input min-h-12 pl-2.5 pr-8 tabular-nums', good && 'border-ok bg-ok-soft')} value={values[f.key] ?? ''} readOnly={checked}
                    onChange={e => set(f.key, e.target.value)} aria-invalid={bad || undefined} aria-describedby={bad ? `ca-${f.key}-fix` : undefined}
                    inputMode={KEYPAD[f.kind]} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} maxLength={20}
                  />
                  {good && <Check aria-hidden className="absolute right-1.5 top-3 text-ok" />}
                  {bad && <X aria-hidden className="absolute right-1.5 top-3 text-bad" />}
                </div>
                {bad && <p id={`ca-${f.key}-fix`} className="col-start-2 mt-0.5 font-semibold text-ok">{t('ca.answer', { a: f.answer })}</p>}
              </div>
            )
          })}
        </div>
      )}

      <div className="mt-4">
        <Feedback ok={ok} title={checked && (ok ? t('fb.right') : p.fields.length > 1 ? t('ca.partly', { n: right, total: p.fields.length }) : t('fb.wrong'))}>
          {!ok && p.board && <p className="font-bold">{t('fb.answer', { a: p.fields[0].answer })}</p>}
          <ol className="grid gap-1.5">{p.steps.map((s, i) => <li key={i} className="break-words">{tr(s)}</li>)}</ol>
        </Feedback>
      </div>

      <EngineFooter
        hints={[p.hint]} shown={hinted.has(index) ? 1 : 0} hintsLeft={hintsLeft - hinted.size}
        onHint={checked ? null : () => setHinted(s => new Set(s).add(index))}
      >
        <Button type="submit">{t(!checked ? 'qz.check' : index + 1 < list.length ? 'ca.next' : 'stage.continue')}</Button>
      </EngineFooter>
    </form>
  )
}
