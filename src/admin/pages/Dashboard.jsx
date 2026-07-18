import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAllPosts } from '@/lib/posts'
import { getAllAds } from '@/lib/ads'
import { getUnreadCount } from '@/lib/messages'
import { getSubscriberCount } from '@/lib/subscribers'

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalPosts: 0,
    published: 0,
    drafts: 0,
    totalAds: 0,
    unreadMessages: 0,
    subscribers: 0,
  })
  const [recentPosts, setRecentPosts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [posts, ads, unread, subs] = await Promise.all([
          getAllPosts(),
          getAllAds(),
          getUnreadCount(),
          getSubscriberCount(),
        ])

        setStats({
          totalPosts: posts.length,
          published: posts.filter((p) => p.status === 'published').length,
          drafts: posts.filter((p) => p.status === 'draft').length,
          totalAds: ads.length,
          unreadMessages: unread,
          subscribers: subs,
        })
        setRecentPosts(posts.slice(0, 5))
      } catch (err) {
        console.error('Dashboard load error:', err)
      } finally {
        setLoading(false)
      }
    }
    loadDashboard()
  }, [])

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 skeleton" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 skeleton rounded-2xl" />
          ))}
        </div>
      </div>
    )
  }

  const statCards = [
    { label: 'Total Posts', value: stats.totalPosts, color: 'bg-accent-50 text-accent-700' },
    { label: 'Published', value: stats.published, color: 'bg-green-50 text-green-700' },
    { label: 'Drafts', value: stats.drafts, color: 'bg-amber-50 text-amber-700' },
    { label: 'Ad Units', value: stats.totalAds, color: 'bg-purple-50 text-purple-700' },
    { label: 'Unread Messages', value: stats.unreadMessages, color: 'bg-red-50 text-red-700' },
    { label: 'Subscribers', value: stats.subscribers, color: 'bg-cyan-50 text-cyan-700' },
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">Dashboard</h1>
        <p className="mt-1 text-sm text-neutral-500">Welcome back! Here's what's happening.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((stat) => (
          <div
            key={stat.label}
            className={`rounded-2xl p-5 ${stat.color}`}
          >
            <p className="text-sm font-medium opacity-75">{stat.label}</p>
            <p className="text-2xl font-bold mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="flex gap-3">
        <Link
          to="/admin/blogs/new"
          className="px-5 py-2.5 rounded-xl text-sm font-medium bg-accent-600 text-white hover:bg-accent-700 transition-colors"
        >
          + New Post
        </Link>
        <Link
          to="/admin/ads/new"
          className="px-5 py-2.5 rounded-xl text-sm font-medium bg-white text-neutral-700 border border-neutral-200 hover:bg-neutral-50 transition-colors"
        >
          + New Ad Unit
        </Link>
      </div>

      {/* Recent posts */}
      <div>
        <h2 className="text-lg font-bold text-neutral-900 mb-4">Recent Posts</h2>
        {recentPosts.length === 0 ? (
          <p className="text-sm text-neutral-500">No posts yet. Create your first one!</p>
        ) : (
          <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-neutral-100">
                  <th className="text-left px-5 py-3 font-medium text-neutral-500">Title</th>
                  <th className="text-left px-5 py-3 font-medium text-neutral-500 hidden sm:table-cell">Status</th>
                  <th className="text-left px-5 py-3 font-medium text-neutral-500 hidden md:table-cell">Date</th>
                  <th className="text-right px-5 py-3 font-medium text-neutral-500">Action</th>
                </tr>
              </thead>
              <tbody>
                {recentPosts.map((post) => (
                  <tr key={post.id} className="border-b border-neutral-50 last:border-0 hover:bg-neutral-50 transition-colors">
                    <td className="px-5 py-3 font-medium text-neutral-900 max-w-xs truncate">{post.title}</td>
                    <td className="px-5 py-3 hidden sm:table-cell">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        post.status === 'published'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}>
                        {post.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-neutral-500 hidden md:table-cell">
                      {new Date(post.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        to={`/admin/blogs/${post.id}/edit`}
                        className="text-accent-600 hover:text-accent-700 font-medium"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
