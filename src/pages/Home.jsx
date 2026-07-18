import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getPublishedPosts, getCategories } from '@/lib/posts'
import { useSettings } from '@/contexts/SettingsContext'
import SEO from '@/components/SEO'
import PostCard from '@/components/PostCard'
import AdSlot from '@/components/AdSlot'
import NewsletterForm from '@/components/NewsletterForm'

export default function Home() {
  const { settings } = useSettings()
  const [posts, setPosts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  const siteTitle = settings.site_title || 'BlogPress'
  const tagline = settings.tagline || 'Insights, stories, and ideas'

  useEffect(() => {
    async function load() {
      try {
        const [{ posts: data }, cats] = await Promise.all([
          getPublishedPosts(1, 7),
          getCategories(),
        ])
        setPosts(data)
        setCategories(cats)
      } catch (err) {
        console.error('Failed to load homepage:', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const featured = posts[0]
  const recentPosts = posts.slice(1, 7)

  return (
    <>
      <SEO
        title="Home"
        description={tagline}
        canonical="/"
      />

      {/* ═══ HERO ═══ */}
      <section className="relative overflow-hidden bg-neutral-900 text-white">
        {/* Animated gradient background */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(76,110,245,0.3)_0%,_transparent_50%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_rgba(91,167,250,0.2)_0%,_transparent_50%)]" />
          {/* Grid pattern overlay */}
          <div className="absolute inset-0 opacity-[0.03]" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }} />
        </div>

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
          <div className="py-20 sm:py-28 lg:py-32">
            <div className="max-w-3xl">
              {/* Eyebrow */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/10 text-xs font-medium text-accent-300 mb-6">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                Fresh content published weekly
              </div>

              {/* Title */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1]">
                <span className="text-white">Where ideas</span>
                <br />
                <span className="bg-gradient-to-r from-accent-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent">
                  come to life
                </span>
              </h1>

              {/* Subtitle */}
              <p className="mt-5 text-lg sm:text-xl text-neutral-400 max-w-xl leading-relaxed">
                {tagline}. Deep dives, actionable insights, and thoughtful analysis
                — crafted for curious minds.
              </p>

              {/* CTA group */}
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/blog"
                  className="group px-6 py-3 rounded-xl text-sm font-semibold bg-accent-600 text-white hover:bg-accent-500 shadow-lg shadow-accent-600/25 hover:shadow-xl hover:shadow-accent-500/30 transition-all duration-300"
                >
                  Explore Articles
                  <span className="inline-block ml-1.5 group-hover:translate-x-0.5 transition-transform">→</span>
                </Link>
                <Link
                  to="/about"
                  className="px-6 py-3 rounded-xl text-sm font-semibold text-neutral-300 border border-neutral-700 hover:border-neutral-500 hover:text-white hover:bg-white/5 transition-all duration-300"
                >
                  About Us
                </Link>
              </div>

              {/* Mini stats */}
              <div className="mt-12 flex items-center gap-8 sm:gap-12">
                {[
                  { value: '50+', label: 'Articles' },
                  { value: '10K+', label: 'Monthly Readers' },
                  { value: '5★', label: 'Quality Content' },
                ].map((stat) => (
                  <div key={stat.label}>
                    <p className="text-2xl sm:text-3xl font-bold text-white">{stat.value}</p>
                    <p className="text-xs sm:text-sm text-neutral-500 mt-0.5">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Decorative bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-white to-transparent" />
      </section>

      {/* ═══ FEATURED POST ═══ */}
      {featured && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 -mt-8 relative z-10">
          <PostCard post={featured} size="large" />
        </section>
      )}

      {/* Ad: header */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 mt-8">
        <AdSlot placement="header" />
      </div>

      {/* ═══ RECENT POSTS ═══ */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-900">Latest Posts</h2>
            <p className="mt-1 text-neutral-500 text-sm">Stay up to date with our newest content</p>
          </div>
          <Link
            to="/blog"
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium text-accent-600 border border-accent-200 hover:bg-accent-50 transition-colors"
          >
            View all
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-72 skeleton rounded-2xl" />
            ))}
          </div>
        ) : recentPosts.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentPosts.slice(0, 3).map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>

            {/* Ad: between-posts */}
            <div className="my-8">
              <AdSlot placement="between-posts" />
            </div>

            {recentPosts.length > 3 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {recentPosts.slice(3).map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-16 rounded-2xl bg-neutral-50 border border-neutral-100">
            <svg className="w-16 h-16 mx-auto text-neutral-200 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
            </svg>
            <p className="text-neutral-500 font-medium">No posts yet</p>
            <p className="text-neutral-400 text-sm mt-1">Content will appear here once you publish your first post.</p>
          </div>
        )}

        {/* Mobile view all link */}
        <div className="sm:hidden mt-6 text-center">
          <Link to="/blog" className="text-sm font-medium text-accent-600 hover:text-accent-700">
            View all posts →
          </Link>
        </div>
      </section>

      {/* ═══ CATEGORIES ═══ */}
      {categories.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-20">
          <h2 className="text-2xl sm:text-3xl font-bold text-neutral-900 mb-6">Explore by Topic</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {categories.map((cat) => (
              <Link
                key={cat}
                to={`/blog?category=${encodeURIComponent(cat)}`}
                className="group p-4 rounded-2xl border border-neutral-200 hover:border-accent-300 hover:bg-accent-50 transition-all duration-200"
              >
                <span className="text-sm font-semibold text-neutral-800 group-hover:text-accent-700 transition-colors">
                  {cat}
                </span>
                <span className="block text-xs text-neutral-400 mt-0.5 group-hover:text-accent-500 transition-colors">
                  Browse →
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ═══ NEWSLETTER ═══ */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-20 mb-16">
        <div className="relative overflow-hidden rounded-3xl bg-neutral-900 p-8 sm:p-12 lg:p-16">
          {/* Background decoration */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(76,110,245,0.25)_0%,_transparent_60%)]" />
          <div className="absolute -bottom-8 -right-8 w-64 h-64 bg-accent-600/10 rounded-full blur-3xl" />

          <div className="relative max-w-xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-medium text-accent-300 mb-4">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              Newsletter
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white">
              Never miss a post
            </h2>
            <p className="mt-3 text-neutral-400 leading-relaxed">
              Join our growing community. Get the best posts delivered straight to your inbox — no spam, unsubscribe anytime.
            </p>
            <div className="mt-6">
              <NewsletterForm />
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
