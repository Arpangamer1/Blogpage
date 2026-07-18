import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getPublishedPosts, searchPosts, getCategories } from '@/lib/posts'
import SEO from '@/components/SEO'
import PostCard from '@/components/PostCard'
import AdSlot from '@/components/AdSlot'

const POSTS_PER_PAGE = 9

export default function Blogs() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [posts, setPosts] = useState([])
  const [total, setTotal] = useState(0)
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  const page = parseInt(searchParams.get('page') || '1', 10)
  const searchQuery = searchParams.get('search') || ''
  const categoryFilter = searchParams.get('category') || ''

  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        let data, count

        if (searchQuery) {
          const results = await searchPosts(searchQuery)
          data = results
          count = results.length
        } else {
          const result = await getPublishedPosts(page, POSTS_PER_PAGE)
          data = result.posts
          count = result.total
        }

        // Client-side category filter
        if (categoryFilter) {
          data = data.filter((p) => p.category === categoryFilter)
          count = data.length
        }

        setPosts(data)
        setTotal(count)

        const cats = await getCategories()
        setCategories(cats)
      } catch (err) {
        console.error('Failed to load posts:', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [page, searchQuery, categoryFilter])

  const totalPages = Math.ceil(total / POSTS_PER_PAGE)

  const updateParams = (updates) => {
    const params = new URLSearchParams(searchParams)
    Object.entries(updates).forEach(([key, value]) => {
      if (value) params.set(key, value)
      else params.delete(key)
    })
    setSearchParams(params)
  }

  return (
    <>
      <SEO
        title="Blog"
        description="Read our latest blog posts on a variety of topics."
        canonical="/blog"
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        {/* Header */}
        <h1 className="text-3xl sm:text-4xl font-bold text-neutral-900">Blog</h1>

        {/* Search */}
        <div className="mt-6 relative">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            defaultValue={searchQuery}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                updateParams({ search: e.target.value, page: null, category: null })
              }
            }}
            placeholder="Search posts..."
            className="w-full pl-11 pr-4 py-3 rounded-xl border border-neutral-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-accent-200 focus:border-accent-400 transition-all"
          />
        </div>

        {/* Category pills */}
        {categories.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              onClick={() => updateParams({ category: null, page: null })}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                !categoryFilter
                  ? 'bg-accent-600 text-white'
                  : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => updateParams({ category: cat, page: null, search: null })}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  categoryFilter === cat
                    ? 'bg-accent-600 text-white'
                    : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Content */}
        <div className="mt-8 lg:grid lg:grid-cols-4 lg:gap-8">
          {/* Posts grid */}
          <div className="lg:col-span-3">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="h-72 skeleton rounded-2xl" />
                ))}
              </div>
            ) : posts.length === 0 ? (
              <div className="text-center py-16">
                <svg className="w-16 h-16 mx-auto text-neutral-200 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p className="text-neutral-500">No posts found.</p>
                {(searchQuery || categoryFilter) && (
                  <button
                    onClick={() => updateParams({ search: null, category: null, page: null })}
                    className="mt-3 text-sm text-accent-600 hover:text-accent-700 font-medium"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {posts.map((post, i) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && !searchQuery && (
              <div className="mt-10 flex items-center justify-center gap-2">
                <button
                  onClick={() => updateParams({ page: String(page - 1) })}
                  disabled={page <= 1}
                  className="px-4 py-2 rounded-xl text-sm font-medium border border-neutral-200 text-neutral-600 hover:bg-neutral-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  ← Prev
                </button>
                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => updateParams({ page: String(i + 1) })}
                    className={`w-10 h-10 rounded-xl text-sm font-medium transition-colors ${
                      page === i + 1
                        ? 'bg-accent-600 text-white'
                        : 'text-neutral-600 hover:bg-neutral-100'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  onClick={() => updateParams({ page: String(page + 1) })}
                  disabled={page >= totalPages}
                  className="px-4 py-2 rounded-xl text-sm font-medium border border-neutral-200 text-neutral-600 hover:bg-neutral-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  Next →
                </button>
              </div>
            )}
          </div>

          {/* Sidebar ad (desktop) */}
          <aside className="hidden lg:block">
            <div className="sticky top-20">
              <AdSlot placement="sidebar" />
            </div>
          </aside>
        </div>

        {/* Mobile between-posts ad */}
        <div className="lg:hidden mt-8">
          <AdSlot placement="between-posts" />
        </div>
      </div>
    </>
  )
}
