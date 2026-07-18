import { Link } from 'react-router-dom'
import { calculateReadingTime, formatReadingTime } from '@/utils/readingTime'

export default function PostCard({ post, size = 'default' }) {
  const readTime = calculateReadingTime(post.content)
  const date = post.published_at
    ? new Date(post.published_at).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : null

  const isLarge = size === 'large'

  return (
    <Link
      to={`/blog/${post.slug}`}
      className={`group block rounded-2xl overflow-hidden bg-white border border-neutral-100 hover:border-neutral-200 hover:shadow-lg transition-all duration-300 ${
        isLarge ? 'md:grid md:grid-cols-2 md:gap-0' : ''
      }`}
    >
      {/* Image */}
      <div className={`relative overflow-hidden ${isLarge ? 'md:h-full h-56' : 'h-48'}`}>
        {post.featured_image_url ? (
          <img
            src={post.featured_image_url}
            alt={post.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-accent-100 to-accent-200 flex items-center justify-center">
            <svg className="w-12 h-12 text-accent-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
            </svg>
          </div>
        )}
        {post.category && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-medium bg-white/90 backdrop-blur-sm text-accent-700">
            {post.category}
          </span>
        )}
      </div>

      {/* Content */}
      <div className={`p-5 ${isLarge ? 'md:p-8 md:flex md:flex-col md:justify-center' : ''}`}>
        <h3 className={`font-bold text-neutral-900 group-hover:text-accent-600 transition-colors line-clamp-2 ${
          isLarge ? 'text-xl md:text-2xl' : 'text-lg'
        }`}>
          {post.title}
        </h3>
        {post.excerpt && (
          <p className={`mt-2 text-neutral-500 line-clamp-2 ${isLarge ? 'text-base' : 'text-sm'}`}>
            {post.excerpt}
          </p>
        )}
        <div className="mt-3 flex items-center gap-3 text-xs text-neutral-400">
          {date && <span>{date}</span>}
          <span>·</span>
          <span>{formatReadingTime(readTime)}</span>
        </div>
      </div>
    </Link>
  )
}
