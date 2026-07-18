import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAllAds, deleteAd, toggleAd } from '@/lib/ads'
import ConfirmDialog from '@/components/ConfirmDialog'

const PLACEMENT_LABELS = {
  header: 'Header',
  sidebar: 'Sidebar',
  'in-article-top': 'In-Article Top',
  'in-article-bottom': 'In-Article Bottom',
  footer: 'Footer',
  'between-posts': 'Between Posts',
}

export default function ManageAds() {
  const [ads, setAds] = useState([])
  const [loading, setLoading] = useState(true)
  const [deleteId, setDeleteId] = useState(null)

  const fetchAds = async () => {
    try {
      const data = await getAllAds()
      setAds(data)
    } catch (err) {
      console.error('Failed to fetch ads:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAds()
  }, [])

  const handleToggle = async (id, currentEnabled) => {
    try {
      await toggleAd(id, !currentEnabled)
      setAds((prev) =>
        prev.map((ad) => (ad.id === id ? { ...ad, enabled: !currentEnabled } : ad))
      )
    } catch (err) {
      console.error('Failed to toggle ad:', err)
    }
  }

  const handleDelete = async () => {
    if (!deleteId) return
    try {
      await deleteAd(deleteId)
      setAds((prev) => prev.filter((ad) => ad.id !== deleteId))
      setDeleteId(null)
    } catch (err) {
      console.error('Failed to delete ad:', err)
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 skeleton" />
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-16 skeleton rounded-xl" />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-neutral-900">Manage Ads</h1>
        <Link
          to="/admin/ads/new"
          className="px-5 py-2.5 rounded-xl text-sm font-medium bg-accent-600 text-white hover:bg-accent-700 transition-colors"
        >
          + New Ad Unit
        </Link>
      </div>

      {ads.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-neutral-500">No ad units yet.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-100">
                <th className="text-left px-5 py-3 font-medium text-neutral-500">Name</th>
                <th className="text-left px-5 py-3 font-medium text-neutral-500 hidden sm:table-cell">Placement</th>
                <th className="text-left px-5 py-3 font-medium text-neutral-500 hidden md:table-cell">Type</th>
                <th className="text-center px-5 py-3 font-medium text-neutral-500">Enabled</th>
                <th className="text-right px-5 py-3 font-medium text-neutral-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              {ads.map((ad) => (
                <tr key={ad.id} className="border-b border-neutral-50 last:border-0 hover:bg-neutral-50 transition-colors">
                  <td className="px-5 py-3 font-medium text-neutral-900">{ad.name}</td>
                  <td className="px-5 py-3 text-neutral-500 hidden sm:table-cell">
                    <span className="px-2 py-0.5 rounded-full text-xs bg-neutral-100 text-neutral-600">
                      {PLACEMENT_LABELS[ad.placement] || ad.placement}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-neutral-500 hidden md:table-cell capitalize">{ad.type?.replace('_', ' ')}</td>
                  <td className="px-5 py-3 text-center">
                    <button
                      onClick={() => handleToggle(ad.id, ad.enabled)}
                      className={`relative w-10 h-5 rounded-full transition-colors ${
                        ad.enabled ? 'bg-green-500' : 'bg-neutral-300'
                      }`}
                    >
                      <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${
                        ad.enabled ? 'translate-x-5' : 'translate-x-0.5'
                      }`} />
                    </button>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        to={`/admin/ads/${ad.id}/edit`}
                        className="text-accent-600 hover:text-accent-700 font-medium"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => setDeleteId(ad.id)}
                        className="text-red-500 hover:text-red-600 font-medium"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteId}
        title="Delete Ad Unit"
        message="Are you sure? This ad will be removed from all placements."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  )
}
