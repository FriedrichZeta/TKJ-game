import { useState } from 'react'
import { useI18n } from '../i18n/index.jsx'
import { decodeProgress } from '../store/progress.js'
import { useGame } from '../store/GameStore.jsx'
import { Button, Field } from '../ui/index.jsx'

/** Paste a code, preview whose it is, then confirm. */
export default function ImportProgress({ onDone, onCancel }) {
  const { t } = useI18n()
  const { progress, replace } = useGame()
  const [code, setCode] = useState('')
  const [error, setError] = useState(false)
  const [found, setFound] = useState(null)

  function read(e) {
    e.preventDefault()
    const p = decodeProgress(code)
    setFound(p)
    setError(!p)
  }
  return (
    <form onSubmit={read} className="grid gap-3 text-left">
      <Field label={t('imp.label')} help={t('imp.help')} error={error && t('imp.error')}>
        {props => (
          <textarea
            {...props} rows={3} className="input break-all font-mono" value={code} spellCheck={false} autoComplete="off" autoCapitalize="off"
            onChange={e => { setCode(e.target.value); setError(false); setFound(null) }}
          />
        )}
      </Field>
      <div role="status">
        {found && (
          <p className="rounded-xl border-2 border-hint bg-night p-3">
            <b>{t('imp.found', { name: found.profile.name, xp: found.xp })}</b>
            {progress && <> {t('imp.replace', { name: progress.profile.name, xp: progress.xp })}</>}
          </p>
        )}
      </div>
      {found
        ? <Button onClick={() => { replace(found); onDone(found) }}>{t('imp.use')}</Button>
        : <Button type="submit" disabled={!code.trim()}>{t('imp.load')}</Button>}
      {onCancel && <Button kind="second" onClick={onCancel}>{t('imp.cancel')}</Button>}
    </form>
  )
}
