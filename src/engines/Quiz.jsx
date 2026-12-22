import { useState } from 'react'
import { Check, X } from 'lucide-react'
import { useI18n } from '../i18n/index.jsx'
import { Button, Feedback, cx } from '../ui/index.jsx'
import { EngineFooter, shuffle, useElapsed } from './shared.jsx'

const squash = s => s.normalize('NFKC').toLowerCase().replace(/\s+/g, '')
const BOOL = [{ value: true, key: 'qz.true' }, { value: false, key: 'qz.false' }]

export function isCorrect(q, given) {
  if (q.type === 'short') return q.answer.some(a => squash(a) === squash(given))
  if (q.type === 'tf') return given[0] === q.answer
  return given.length === q.answer.length && q.answer.every(a => given.includes(a))
}

/** QZ engine. config: {questions}. Handles mcq, multi, tf, and short. */
export default function Quiz({ config, hintsLeft = 0, onComplete }) {
  const { t, tr } = useI18n()
  const elapsed = useElapsed()
  const [orders] = useState(() => config.questions.map(q => q.options && shuffle(q.options.keys())))
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState([])
  const [text, setText] = useState('')
  const [checked, setChecked] = useState(false)
  const [hinted, setHinted] = useState(() => new Set())
  const [mistakes, setMistakes] = useState([])

  const q = config.questions[index]
  const total = config.questions.length
  const given = q.type === 'short' ? text : picked
  const answered = q.type === 'short' ? text.trim() !== '' : picked.length > 0
  const ok = checked && isCorrect(q, given)

  const label = v => (typeof v === 'boolean' ? t(v ? 'qz.true' : 'qz.false') : tr(q.options[v]))
  const both = v => (typeof v === 'boolean' ? { key: v ? 'qz.true' : 'qz.false' } : q.options[v])
  const correct = q.type === 'short' ? [q.display] : q.type === 'tf' ? [both(q.answer)] : q.answer.map(both)
  const correctText = q.type === 'short' ? tr(q.display) : q.type === 'tf' ? label(q.answer) : q.answer.map(label).join(', ')

  const toggle = v => setPicked(p => (q.type !== 'multi' ? [v] : p.includes(v) ? p.filter(x => x !== v) : [...p, v]))

  function submit(e) {
    e.preventDefault()
    if (!checked) {
      if (!answered) return
      setChecked(true)
      if (!isCorrect(q, given)) {
        setMistakes(m => [...m, { id: q.id, prompt: q.text, given: q.type === 'short' ? [text.trim()] : picked.map(both), correct, explain: q.explain }])
      }
    } else if (index + 1 < total) {
      setIndex(index + 1)
      setPicked([])
      setText('')
      setChecked(false)
    } else {
      onComplete({ score: total - mistakes.length, maxScore: total, mistakes, hintsUsed: hinted.size, timeMs: elapsed() })
    }
  }

  const options = q.type === 'tf'
    ? BOOL.map(b => ({ v: b.value, text: t(b.key), right: q.answer === b.value }))
    : q.options && orders[index].map(i => ({ v: i, text: tr(q.options[i]), right: q.answer.includes(i) }))

  return (
    <form onSubmit={submit} data-kind={q.kind} className="flex grow flex-col">
      <p className="text-mute">{t('qz.count', { n: index + 1, total })}</p>
      <h2 id="qz-text" className="mt-1 text-[1.375rem] font-bold leading-tight">{tr(q.text)}</h2>
      {q.type === 'multi' && <p className="mt-1 text-mute">{t('qz.multi')}</p>}

      {options ? (
        <div role={q.type === 'multi' ? 'group' : 'radiogroup'} aria-labelledby="qz-text" className={cx('mt-5 grid gap-2', q.type === 'tf' && 'grid-cols-2')}>
          {options.map(o => {
            const on = picked.includes(o.v)
            const mark = checked && (o.right ? 'right' : on ? 'wrong' : null)
            return (
              <label key={`${q.id}-${o.v}`} className={cx('option', on && 'option-on', mark && `option-${mark}`, checked && 'cursor-default')}>
                <input
                  type={q.type === 'multi' ? 'checkbox' : 'radio'} name={q.id} checked={on} disabled={checked}
                  onChange={() => toggle(o.v)} className="pick"
                />
                <span className="grow">{o.text}</span>
                {mark === 'right' && <Check aria-hidden className="shrink-0 text-ok" />}
                {mark === 'wrong' && <X aria-hidden className="shrink-0 text-bad" />}
              </label>
            )
          })}
        </div>
      ) : (
        <label className="mt-5 grid gap-1.5 font-semibold">
          {t('qz.answer')}
          <input
            key={q.id} className="input" value={text} onChange={e => setText(e.target.value)} readOnly={checked}
            autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} maxLength={60}
          />
        </label>
      )}

      <div className="mt-4">
        <Feedback ok={ok} title={checked && t(ok ? 'fb.right' : 'fb.wrong')}>
          {!ok && picked.filter(v => q.optionExplain?.[v]).map(v => <p key={v}>{tr(q.optionExplain[v])}</p>)}
          {!ok && <p className="font-bold">{t('fb.answer', { a: correctText })}</p>}
          <p>{tr(q.explain)}</p>
        </Feedback>
      </div>

      <EngineFooter
        hints={[q.hint]} shown={hinted.has(q.id) ? 1 : 0} hintsLeft={hintsLeft - hinted.size}
        onHint={checked ? null : () => setHinted(s => new Set(s).add(q.id))}
      >
        <Button type="submit" disabled={!checked && !answered}>
          {t(!checked ? 'qz.check' : index + 1 < total ? 'qz.next' : 'qz.finish')}
        </Button>
      </EngineFooter>
    </form>
  )
}
