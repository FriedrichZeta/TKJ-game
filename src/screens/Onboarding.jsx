import { useRef, useState } from 'react'
import Avatar from '../art/Avatar.jsx'
import { useI18n } from '../i18n/index.jsx'
import { AVATARS, NAME_MAX, TRACKS } from '../store/progress.js'
import { useGame } from '../store/GameStore.jsx'
import { BackButton, Button, Field, LangPicker, Title, cx } from '../ui/index.jsx'

/** Creates the profile, or edits it when one exists. */
export default function Onboarding({ go, setLang }) {
  const { t, lang } = useI18n()
  const { progress, create, updateProfile } = useGame()
  const [editing] = useState(!!progress)
  const [form, setForm] = useState(() => progress?.profile ?? { name: '', avatar: 0, track: 'beginner', classCode: '' })
  const [error, setError] = useState(false)
  const nameRef = useRef(null)
  const set = patch => setForm(f => ({ ...f, ...patch }))

  function save(e) {
    e.preventDefault()
    const name = form.name.trim()
    if (!name) {
      setError(true)
      nameRef.current.focus()
      return
    }
    const profile = { ...form, name, classCode: form.classCode.trim(), lang }
    if (editing) updateProfile(profile)
    else create(profile)
    go({ name: editing ? 'profile' : 'map' }, { replace: true })
  }

  return (
    <form onSubmit={save} noValidate className="mx-auto grid max-w-xl gap-6 py-5">
      <div className="flex items-start gap-3">
        <BackButton onClick={() => go({ name: editing ? 'profile' : 'splash' }, { replace: true })} />
        <div className="pt-1">
          <Title>{t(editing ? 'onb.editTitle' : 'onb.title')}</Title>
          <p className="text-mute">{t('onb.intro')}</p>
        </div>
      </div>

      <LangPicker value={lang} onChange={setLang} />

      <Field label={t('onb.name')} help={t('onb.nameHelp')} error={error && t('onb.nameError')}>
        {props => (
          <input
            {...props} ref={nameRef} className="input" value={form.name} maxLength={NAME_MAX} autoComplete="nickname"
            onChange={e => { set({ name: e.target.value }); setError(false) }}
          />
        )}
      </Field>

      <fieldset>
        <legend className="mb-2 font-bold">{t('onb.avatar')}</legend>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
          {Array.from({ length: AVATARS }, (_, i) => (
            <label key={i} className={cx('cursor-pointer rounded-3xl border-4 has-focus-visible:outline-3 has-focus-visible:outline-hint', form.avatar === i ? 'border-ink' : 'border-transparent')}>
              <input type="radio" name="avatar" className="sr-only" checked={form.avatar === i} onChange={() => set({ avatar: i })} aria-label={t('onb.avatarN', { n: i + 1 })} />
              <Avatar id={i} className="mx-auto w-full max-w-24" />
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 font-bold">{t('onb.track')}</legend>
        <div className="grid gap-3">
          {TRACKS.map(id => (
            <label key={id} className={cx('option', form.track === id && 'option-on')}>
              <input type="radio" name="track" className="size-5 shrink-0 accent-cable" checked={form.track === id} onChange={() => set({ track: id })} />
              <span><b>{t(`track.${id}`)}</b><br /><span className="text-mute">{t(`track.${id}.d`)}</span></span>
            </label>
          ))}
        </div>
        {form.track !== 'beginner' && <p role="status" className="mt-3 text-hint">{t('onb.trackNote')}</p>}
      </fieldset>

      <Field label={t('onb.class')} help={t('onb.classHelp')}>
        {props => <input {...props} className="input" value={form.classCode} maxLength={20} autoComplete="off" autoCapitalize="characters" onChange={e => set({ classCode: e.target.value })} />}
      </Field>

      <Button type="submit">{t(editing ? 'onb.update' : 'onb.save')}</Button>
    </form>
  )
}
