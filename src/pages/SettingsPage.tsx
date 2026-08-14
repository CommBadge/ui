import { useState } from 'react'
import { api, ApiError } from '../lib/apiClient'
import { useAuth } from '../hooks/useAuth'
import { CharacterCounter } from '../components/CharacterCounter'

const MAX_LENGTH = 500
const PLACEHOLDER = '{twitch_url}'

function validate(template: string): string | null {
  const trimmed = template.trim()
  if (trimmed.length > MAX_LENGTH) {
    return `Shoutout template must be at most ${MAX_LENGTH} characters.`
  }
  if (trimmed !== '' && template.split(PLACEHOLDER).length - 1 !== 1) {
    return `Template must contain exactly one ${PLACEHOLDER} placeholder, or leave it blank to use the default.`
  }
  return null
}

export function SettingsPage() {
  const { user } = useAuth()
  const [template, setTemplate] = useState(user?.shoutout_template ?? '')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    const err = validate(template)
    if (err) {
      setError(err)
      setSuccess(false)
      return
    }
    setSaving(true)
    setError(null)
    setSuccess(false)
    try {
      await api.patch('/me/shoutout-template', { template: template.trim() })
      setSuccess(true)
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Failed to save template.')
    } finally {
      setSaving(false)
    }
  }

  const remaining = MAX_LENGTH - template.length

  return (
    <div className="page settings-page">
      <h1 className="settings-page__title">Stream Settings</h1>

      <section className="settings-page__section">
        <h2 className="settings-page__heading">Auto-shoutout template</h2>
        <p className="settings-page__desc">
          When you go live, CommBadge watches your Twitch chat and shouts out the first
          fellow community member to post. This template controls the message posted in
          your chat. Use <code>{PLACEHOLDER}</code> where their channel URL should go.
          Leave blank to use the default: <code>Go check out {PLACEHOLDER}!</code>
        </p>

        <div className="form-field">
          <label className="form-label" htmlFor="shoutout-template">Shoutout template</label>
          <textarea
            id="shoutout-template"
            className="form-input form-textarea"
            value={template}
            onChange={(e) => { setTemplate(e.target.value); setSuccess(false); setError(null) }}
            maxLength={MAX_LENGTH}
            rows={3}
            placeholder={`Go check out ${PLACEHOLDER}!`}
            autoFocus
          />
          <div className="settings-page__counter">
            <CharacterCounter current={template.length} max={MAX_LENGTH} />
            <span className="settings-page__remaining">{remaining} characters left</span>
          </div>
        </div>

        {error && <p className="form-error">{error}</p>}
        {success && <p className="settings-page__success">Saved.</p>}

        <div className="settings-page__actions">
          <button className="btn btn--primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save template'}
          </button>
        </div>
      </section>
    </div>
  )
}
