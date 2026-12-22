import { useEffect, useId, useRef } from 'react'
import { Check, ChevronLeft, Star, X } from 'lucide-react'
import { LANGS, useI18n } from '../i18n/index.jsx'

export const cx = (...c) => c.filter(Boolean).join(' ')

export function Button({ kind = 'primary', className, ...props }) {
  return <button type="button" className={cx('btn', `btn-${kind}`, className)} {...props} />
}

export function BackButton({ onClick, label, close }) {
  const { t } = useI18n()
  const Icon = close ? X : ChevronLeft
  return (
    <button type="button" className="btn-icon" onClick={onClick} aria-label={label ?? t('nav.back')} title={label ?? t('nav.back')}>
      <Icon aria-hidden />
    </button>
  )
}

/** Screen heading. App moves focus here on every screen change. */
export const Title = ({ className, ...props }) => (
  <h1 tabIndex={-1} className={cx('text-2xl font-extrabold leading-tight outline-none', className)} {...props} />
)

export function Stars({ n, size = 20, className }) {
  const { t } = useI18n()
  return (
    <span role="img" aria-label={t('level.stars', { n })} className={cx('inline-flex gap-0.5', className)}>
      {[1, 2, 3].map(i => (
        <Star key={i} size={size} aria-hidden className={i <= n ? 'fill-star text-star' : 'text-line'} />
      ))}
    </span>
  )
}

export function Bar({ value, label }) {
  const pct = Math.round(value * 100)
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="h-3 overflow-hidden rounded-full bg-night">
      <div className="h-full rounded-full bg-cable transition-[width] duration-300" style={{ width: `${pct}%` }} />
    </div>
  )
}

export function LangPicker({ value, onChange }) {
  const { t } = useI18n()
  return (
    <div role="group" aria-label={t('lang.label')} className="inline-flex rounded-xl bg-night p-1">
      {LANGS.map(([code, name]) => (
        <button
          key={code} type="button" lang={code} aria-pressed={value === code} onClick={() => onChange(code)}
          className={cx('min-h-11 rounded-lg px-4 font-semibold', value === code ? 'bg-ink text-night' : 'text-mute')}
        >
          {name}
        </button>
      ))}
    </div>
  )
}

/** Label, help, and error wired to one control. children receives the props to spread on it. */
export function Field({ label, help, error, children }) {
  const id = useId()
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="font-bold">{label}</label>
      {children({ id, 'aria-describedby': `${id}-help`, 'aria-invalid': error ? true : undefined })}
      <p id={`${id}-help`} className={error ? 'text-bad' : 'text-mute'}>{error || help}</p>
    </div>
  )
}

/** Answer feedback: icon, word, and color, so color is never the only signal. */
export function Feedback({ ok, title, follow = true, children }) {
  const Icon = ok ? Check : X
  const box = useRef(null)
  useEffect(() => { if (title && follow) box.current.scrollIntoView({ block: 'nearest' }) }, [title, follow])
  return (
    <div ref={box} role="status" className="min-w-0">
      {title && (
        <div className={cx('pop rounded-2xl border-2 bg-night p-4', ok ? 'border-ok' : 'border-bad')}>
          <p className={cx('flex items-center gap-2 text-lg font-extrabold', ok ? 'text-ok' : 'text-bad')}>
            <Icon aria-hidden className="shrink-0" /> {title}
          </p>
          <div className="mt-2 grid gap-2">{children}</div>
        </div>
      )}
    </div>
  )
}

/** Modal built on <dialog>: focus trap, Esc, and focus return come from the browser. */
export function Dialog({ open, onClose, title, children, actions }) {
  const ref = useRef(null)
  const id = useId()
  useEffect(() => {
    const d = ref.current
    if (open && !d.open) d.showModal?.()
    if (!open && d.open) d.close?.()
  }, [open])
  return (
    <dialog ref={ref} aria-labelledby={id} onClose={onClose} className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-2xl border border-line bg-panel p-5 text-ink backdrop:bg-black/70">
      <h2 id={id} className="text-xl font-extrabold">{title}</h2>
      <div className="mt-2 text-mute">{children}</div>
      <div className="mt-5 grid gap-3">{actions}</div>
    </dialog>
  )
}
