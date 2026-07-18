import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAllPosts, deletePost } from '@/lib/posts'
import ConfirmDialog from '@/components/ConfirmDialog'

export default function ManageBlogs() {
  const [posts, setPosts] = useState([])
  const [filtered, setFiltered] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [deleteId, setDeleteId] = useState(null)

  const fetchPosts = async () => {
    try {
      const data = await getAllPosts()
      setPosts(data)
      setFiltered(data)
    } catch (err) {
      console.error('Failed to fetch posts:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPosts()
  }, [])

  useEffect(() => {
    if (!search.trim()) {
      setFiltered(posts)
    } else {
      const q = search.toLowerCase()
      setFiltered(
        posts.filter(
          (p) =>
            p.title.toLowerCase().includes(q) ||
            p.category?.toLowerCase().includes(q) ||
            p.tags?.some((t) => t.toLowerCase().includes(q))
        )
      )
    }
  }, [search, posts])

  const handleDelete = async () => {
    if (!deleteId) return
    try {
      await deletePost(deleteId)
      setPosts((prev) => prev.filter((p) => p.id !== deleteId))
      setDeleteId(null)
    } catch (err) {
      console.error('Failed to delete post:', err)
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 skeleton" />
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-16 skeleton rounded-xl" />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-neutral-900">Manage Blogs</h1>
        <Link
          to="/admin/blogs/new"
          className="px-5 py-2.5 rounded-xl text-sm font-medium bg-accent-600 text-white hover:bg-accent-700 transition-colors"
        >
          + New Post
        </Link>
      </div>

      {/* Search */}
      <div className="relative">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search posts..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-accent-200 focus:border-accent-400 transition-all"
        />
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-neutral-500">No posts found.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-neutral-100">
                  <th className="text-left px-5 py-3 font-medium text-neutral-500">Title</th>
                  <th className="text-left px-5 py-3 font-medium text-neutral-500 hidden sm:table-cell">Status</th>
                  <th className="text-left px-5 py-3 font-medium text-neutral-500 hidden md:table-cell">Category</th>
                  <th className="text-left px-5 py-3 font-medium text-neutral-500 hidden lg:table-cell">Date</th>
                  <th className="text-left px-5 py-3 font-medium text-neutral-500 hidden lg:table-cell">Views</th>
                  <th className="text-right px-5 py-3 font-medium text-neutral-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((post) => (
                  <tr key={post.id} className="border-b border-neutral-50 last:border-0 hover:bg-neutral-50 transition-colors">
                    <td className="px-5 py-3 font-medium text-neutral-900 max-w-xs truncate">
                      {post.title}
                    </td>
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
                      {post.category || '—'}
                    </td>
                    <td className="px-5 py-3 text-neutral-500 hidden lg:table-cell">
                      {post.published_at
                        ? new Date(post.published_at).toLocaleDateString()
                        : new Date(post.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3 text-neutral-500 hidden lg:table-cell">
                      {post.views || 0}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/admin/blogs/${post.id}/edit`}
                          className="text-accent-600 hover:text-accent-700 font-medium"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => setDeleteId(post.id)}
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
        </div>
      )}

      <ConfirmDialog
        open={!!deleteId}
        title="Delete Post"
        message="Are you sure? This action cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  )
}
