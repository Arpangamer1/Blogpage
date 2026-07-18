import { useEffect, useState } from 'react'
import { getAllSettings, setSettings } from '@/lib/settings'
import { getMessages, markAsRead } from '@/lib/messages'
import { useSettings } from '@/contexts/SettingsContext'
import ImageUploader from '@/components/ImageUploader'

export default function Settings() {
  const { refreshSettings } = useSettings()

  const [form, setForm] = useState({
    site_title: '',
    tagline: '',
    logo_url: '',
    social_x: '',
    social_instagram: '',
    social_youtube: '',
    affiliate_disclosure: '',
    analytics_id: '',
  })

  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    async function load() {
      try {
        const [settings, msgs] = await Promise.all([
          getAllSettings(),
          getMessages(),
        ])
        setForm((prev) => ({ ...prev, ...settings }))
        setMessages(msgs)
      } catch (err) {
        console.error('Failed to load settings:', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const entries = Object.entries(form).map(([key, value]) => ({
        key,
        value: value || '',
      }))
      await setSettings(entries)
      await refreshSettings()
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (err) {
      console.error('Failed to save settings:', err)
    } finally {
      setSaving(false)
    }
  }

  const handleMarkRead = async (id) => {
    try {
      await markAsRead(id)
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, read: true } : m))
      )
    } catch (err) {
      console.error('Failed to mark message as read:', err)
    }
  }

  if (loading) {
    return (
      <div className="space-y-4 max-w-2xl">
        <div className="h-8 w-48 skeleton" />
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-12 skeleton rounded-xl" />
        ))}
      </div>
    )
  }

  return (
    <div className="max-w-2xl space-y-8">
      <h1 className="text-2xl font-bold text-neutral-900">Settings</h1>

      {/* Site info */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-neutral-800">Site Information</h2>
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-1.5">Site Title</label>
          <input
            type="text"
            value={form.site_title}
            onChange={(e) => handleChange('site_title', e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-accent-200 focus:border-accent-400 transition-all"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-1.5">Tagline</label>
          <input
            type="text"
            value={form.tagline}
            onChange={(e) => handleChange('tagline', e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-accent-200 focus:border-accent-400 transition-all"
          />
        </div>
        <ImageUploader
          bucket="site-assets"
          currentUrl={form.logo_url}
          onUpload={(url) => handleChange('logo_url', url)}
          onRemove={() => handleChange('logo_url', '')}
          label="Logo"
        />
      </section>

      {/* Social links */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-neutral-800">Social Links</h2>
        {[
          { key: 'social_x', label: 'X (Twitter)', placeholder: 'https://x.com/youraccount' },
          { key: 'social_instagram', label: 'Instagram', placeholder: 'https://instagram.com/youraccount' },
          { key: 'social_youtube', label: 'YouTube', placeholder: 'https://youtube.com/@yourchannel' },
        ].map((social) => (
          <div key={social.key}>
            <label className="block text-sm font-medium text-neutral-700 mb-1.5">{social.label}</label>
            <input
              type="url"
              value={form[social.key]}
              onChange={(e) => handleChange(social.key, e.target.value)}
              placeholder={social.placeholder}
              className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-accent-200 focus:border-accent-400 transition-all"
            />
          </div>
        ))}
      </section>

      {/* Disclosure */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-neutral-800">Affiliate Disclosure</h2>
        <textarea
          value={form.affiliate_disclosure}
          onChange={(e) => handleChange('affiliate_disclosure', e.target.value)}
          rows={4}
          className="w-full px-4 py-3 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-accent-200 focus:border-accent-400 transition-all resize-none"
        />
      </section>

      {/* Analytics */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-neutral-800">Analytics</h2>
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-1.5">Analytics ID (GA / Plausible)</label>
          <input
            type="text"
            value={form.analytics_id}
            onChange={(e) => handleChange('analytics_id', e.target.value)}
            placeholder="G-XXXXXXXXXX"
            className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-accent-200 focus:border-accent-400 transition-all"
          />
        </div>
      </section>

      {/* Save button */}
      <div className="flex items-center gap-3">
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-2.5 rounded-xl text-sm font-medium text-white bg-accent-600 hover:bg-accent-700 transition-colors disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
        {saved && (
          <span className="text-sm text-green-600 animate-pulse">Settings saved ✓</span>
        )}
      </div>

      {/* Messages inbox */}
      <section className="space-y-4 pt-4 border-t border-neutral-200">
        <h2 className="text-lg font-semibold text-neutral-800">
          Contact Messages
          {messages.filter((m) => !m.read).length > 0 && (
            <span className="ml-2 px-2 py-0.5 rounded-full text-xs bg-red-100 text-red-600">
              {messages.filter((m) => !m.read).length} new
            </span>
          )}
        </h2>
        {messages.length === 0 ? (
          <p className="text-sm text-neutral-500">No messages yet.</p>
        ) : (
          <div className="space-y-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`p-4 rounded-xl border transition-colors ${
                  msg.read
                    ? 'bg-white border-neutral-100'
                    : 'bg-accent-50 border-accent-200'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-neutral-900">{msg.name || 'Anonymous'}</span>
                  <span className="text-xs text-neutral-400">
                    {new Date(msg.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-xs text-neutral-500 mb-2">{msg.email}</p>
                <p className="text-sm text-neutral-700">{msg.message}</p>
                {!msg.read && (
                  <button
                    onClick={() => handleMarkRead(msg.id)}
                    className="mt-2 text-xs text-accent-600 hover:text-accent-700 font-medium"
                  >
                    Mark as read
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
