import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getAdById, createAd, updateAd } from '@/lib/ads'
import ImageUploader from '@/components/ImageUploader'

const PLACEMENTS = [
  { value: 'header', label: 'Header' },
  { value: 'sidebar', label: 'Sidebar' },
  { value: 'in-article-top', label: 'In-Article Top' },
  { value: 'in-article-bottom', label: 'In-Article Bottom' },
  { value: 'footer', label: 'Footer' },
  { value: 'between-posts', label: 'Between Posts' },
]

const TYPES = [
  { value: 'adsense', label: 'AdSense Snippet' },
  { value: 'html', label: 'Custom HTML' },
  { value: 'image_link', label: 'Image + Link' },
]

export default function AdEditor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEditing = Boolean(id)

  const [form, setForm] = useState({
    name: '',
    placement: 'header',
    type: 'image_link',
    content: '',
    image_url: '',
    link_url: '',
    enabled: true,
  })

  const [loading, setLoading] = useState(isEditing)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isEditing) return
    async function loadAd() {
      try {
        const ad = await getAdById(id)
        setForm(ad)
      } catch (err) {
        setError('Failed to load ad unit.')
      } finally {
        setLoading(false)
      }
    }
    loadAd()
  }, [id, isEditing])

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleSave = async () => {
    if (!form.name.trim()) {
      setError('Name is required.')
      return
    }

    setError('')
    setSaving(true)

    try {
      if (isEditing) {
        await updateAd(id, form)
      } else {
        await createAd(form)
      }
      navigate('/admin/ads')
    } catch (err) {
      setError(err.message || 'Failed to save ad unit.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-4 max-w-2xl">
        <div className="h-8 w-48 skeleton" />
        <div className="h-12 skeleton rounded-xl" />
        <div className="h-32 skeleton rounded-xl" />
      </div>
    )
  }

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold text-neutral-900">
        {isEditing ? 'Edit Ad Unit' : 'New Ad Unit'}
      </h1>

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="space-y-5">
        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-1.5">Name</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => handleChange('name', e.target.value)}
            placeholder="e.g., Sidebar Banner"
            className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-accent-200 focus:border-accent-400 transition-all"
          />
        </div>

        {/* Placement */}
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-1.5">Placement</label>
          <select
            value={form.placement}
            onChange={(e) => handleChange('placement', e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-accent-200 focus:border-accent-400 transition-all bg-white"
          >
            {PLACEMENTS.map((p) => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
          </select>
        </div>

        {/* Type */}
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-1.5">Type</label>
          <div className="flex gap-2">
            {TYPES.map((t) => (
              <button
                key={t.value}
                onClick={() => handleChange('type', t.value)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                  form.type === t.value
                    ? 'bg-accent-600 text-white'
                    : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Conditional fields based on type */}
        {(form.type === 'adsense' || form.type === 'html') && (
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1.5">
              {form.type === 'adsense' ? 'AdSense Code' : 'HTML Code'}
            </label>
            <textarea
              value={form.content}
              onChange={(e) => handleChange('content', e.target.value)}
              placeholder={form.type === 'adsense' ? 'Paste your AdSense script here...' : 'Enter custom HTML...'}
              rows={6}
              className="w-full px-4 py-3 rounded-xl border border-neutral-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-accent-200 focus:border-accent-400 transition-all resize-none"
            />
          </div>
        )}

        {form.type === 'image_link' && (
          <>
            <ImageUploader
              bucket="ad-images"
              currentUrl={form.image_url}
              onUpload={(url) => handleChange('image_url', url)}
              onRemove={() => handleChange('image_url', '')}
              label="Ad Image"
            />
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">Destination URL</label>
              <input
                type="url"
                value={form.link_url}
                onChange={(e) => handleChange('link_url', e.target.value)}
                placeholder="https://example.com/offer"
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-accent-200 focus:border-accent-400 transition-all"
              />
            </div>
          </>
        )}

        {/* Enabled toggle */}
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={form.enabled}
            onChange={(e) => handleChange('enabled', e.target.checked)}
            className="w-4 h-4 rounded border-neutral-300 text-accent-600 focus:ring-accent-500"
          />
          <span className="text-sm font-medium text-neutral-700">Enabled</span>
        </label>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-4">
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-2.5 rounded-xl text-sm font-medium text-white bg-accent-600 hover:bg-accent-700 transition-colors disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Ad Unit'}
        </button>
        <button
          onClick={() => navigate('/admin/ads')}
          className="px-4 py-2.5 rounded-xl text-sm font-medium text-neutral-600 hover:bg-neutral-100 transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}
