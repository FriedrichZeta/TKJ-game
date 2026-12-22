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

/** White work surface: fills the rest of a phone screen, and becomes a card on wide ones. */
export const Sheet = ({ className, bar, children }) => (
  <div className={cx('sheet mx-auto flex w-full max-w-2xl grow flex-col rounded-t-[1.75rem] px-4 pt-5 sm:mb-10 sm:w-[calc(100%-2rem)] sm:grow-0 sm:rounded-[1.75rem] sm:px-8 sm:pt-8', !bar && 'pb-8', className)}>
    {children}
  </div>
)

/** Main actions of a mission screen, always at the bottom edge of its sheet. */
export const ActionBar = ({ children }) => (
  <div className="sticky bottom-0 z-10 -mx-4 mt-auto flex items-center gap-3 border-t border-line bg-surface px-4 pb-[max(.75rem,env(safe-area-inset-bottom))] pt-3 sm:-mx-8 sm:rounded-b-[1.75rem] sm:px-8 sm:py-4">
    {children}
  </div>
)

/** Screen heading. App moves focus here on every screen change. */
export const Title = ({ className, size = 'text-[1.75rem] leading-[1.15]', ...props }) => (
  <h1 tabIndex={-1} className={cx('font-bold outline-none', size, className)} {...props} />
)

export function Stars({ n, size = 20, className }) {
  const { t } = useI18n()
  return (
    <span role="img" aria-label={t('level.stars', { n })} className={cx('inline-flex gap-0.5', className)}>
      {[1, 2, 3].map(i => (
        <Star key={i} size={size} aria-hidden className={i <= n ? 'fill-star text-star' : 'text-edge'} />
      ))}
    </span>
  )
}

export function Bar({ value, label }) {
  const pct = Math.round(value * 100)
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="h-2 overflow-hidden rounded-full bg-raised">
      <div className="h-full rounded-full bg-ink" style={{ width: `${pct}%` }} />
    </div>
  )
}

export function LangPicker({ value, onChange }) {
  const { t } = useI18n()
  return (
    <div role="group" aria-label={t('lang.label')} className="inline-flex rounded-full bg-panel p-1">
      {LANGS.map(([code, name]) => (
        <button
          key={code} type="button" lang={code} aria-pressed={value === code} onClick={() => onChange(code)}
          className={cx('min-h-11 rounded-full px-4 font-semibold', value === code ? 'bg-ink text-paper' : 'text-mute')}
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
      <label htmlFor={id} className="font-semibold">{label}</label>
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
        <div className={cx('pop rounded-2xl p-4', ok ? 'bg-ok-soft' : 'bg-bad-soft')}>
          <p className={cx('flex items-center gap-2 text-lg font-bold', ok ? 'text-ok' : 'text-bad')}>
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
    <dialog ref={ref} aria-labelledby={id} onClose={onClose} className="sheet m-auto w-[min(26rem,calc(100vw-2rem))] rounded-3xl p-6 backdrop:bg-night/80">
      <h2 id={id} className="text-xl font-bold">{title}</h2>
      <div className="mt-2 text-mute">{children}</div>
      <div className="mt-5 grid gap-3">{actions}</div>
    </dialog>
  )
}
