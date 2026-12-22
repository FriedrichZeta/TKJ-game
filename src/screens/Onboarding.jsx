import { useRef, useState } from 'react'
import Avatar from '../art/Avatar.jsx'
import { STANDARDS, WIRES } from '../content/cabling.js'
import { useI18n } from '../i18n/index.jsx'
import { AVATARS, NAME_MAX, TRACKS, titleFor } from '../store/progress.js'
import { useGame } from '../store/GameStore.jsx'
import { ActionBar, BackButton, Button, Field, LangPicker, Sheet, Title, cx } from '../ui/index.jsx'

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
    <>
      <div className="band max-w-2xl pb-6 pt-3 md:pt-8">
        <div className="flex items-center justify-between">
          <span className="-ml-2"><BackButton onClick={() => go({ name: editing ? 'profile' : 'splash' }, { replace: true })} /></span>
          <LangPicker value={lang} onChange={setLang} />
        </div>
        <Title className="mt-4">{t(editing ? 'onb.editTitle' : 'onb.title')}</Title>

        {/* The badge fills in while the form below does. */}
        <div aria-hidden className="sheet mt-4 flex max-w-sm items-center gap-4 rounded-2xl p-3 pr-5">
          <Avatar id={form.avatar} className="size-20 shrink-0" />
          <div className="min-w-0 grow">
            <p className={cx('truncate text-xl font-bold', !form.name.trim() && 'text-mute')}>{form.name.trim() || '…'}</p>
            <p className="text-mute">{t(`title.${titleFor(progress?.xp ?? 0).id}`)}</p>
            <div className="mt-2 flex h-1.5 gap-1">{STANDARDS.T568B.map(w => <span key={w} className="grow rounded-full" style={{ background: WIRES[w].color, opacity: WIRES[w].striped ? 0.45 : 1 }} />)}</div>
          </div>
        </div>
      </div>

      <form onSubmit={save} noValidate className="contents">
        <Sheet bar className="gap-7">
          <Field label={t('onb.name')} help={t('onb.nameHelp')} error={error && t('onb.nameError')}>
            {props => (
              <input
                {...props} ref={nameRef} className="input" value={form.name} maxLength={NAME_MAX} autoComplete="nickname"
                onChange={e => { set({ name: e.target.value }); setError(false) }}
              />
            )}
          </Field>

          <fieldset>
            <legend className="mb-2 font-semibold">{t('onb.avatar')}</legend>
            <div className="grid max-w-md grid-cols-6 gap-2">
              {Array.from({ length: AVATARS }, (_, i) => (
                <label key={i} className={cx('cursor-pointer rounded-2xl outline-offset-2 has-focus-visible:outline-3 has-focus-visible:outline-focus', form.avatar === i ? 'ring-3 ring-ink ring-offset-2 ring-offset-surface' : 'hover:ring-3 hover:ring-line')}>
                  <input type="radio" name="avatar" className="sr-only" checked={form.avatar === i} onChange={() => set({ avatar: i })} aria-label={t('onb.avatarN', { n: i + 1 })} />
                  <Avatar id={i} className="w-full" />
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-2 font-semibold">{t('onb.track')}</legend>
            <div className="grid gap-2">
              {TRACKS.map(id => (
                <label key={id} className={cx('option', form.track === id && 'option-on')}>
                  <input type="radio" name="track" className="pick" checked={form.track === id} onChange={() => set({ track: id })} />
                  <span><span className="font-semibold">{t(`track.${id}`)}</span><br /><span className="text-mute">{t(`track.${id}.d`)}</span></span>
                </label>
              ))}
            </div>
            {form.track !== 'beginner' && <p role="status" className="mt-3 rounded-xl bg-hint-soft p-3">{t('onb.trackNote')}</p>}
          </fieldset>

          <Field label={t('onb.class')} help={t('onb.classHelp')}>
            {props => <input {...props} className="input" value={form.classCode} maxLength={20} autoComplete="off" autoCapitalize="characters" onChange={e => set({ classCode: e.target.value })} />}
          </Field>

          <ActionBar><Button type="submit" className="grow">{t(editing ? 'onb.update' : 'onb.save')}</Button></ActionBar>
        </Sheet>
      </form>
    </>
  )
}
