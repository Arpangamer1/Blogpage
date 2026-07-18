import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getPostBySlug, getPostsByCategory, incrementViews } from '@/lib/posts'
import { processAffiliateLinks } from '@/utils/affiliateLinks'
import { calculateReadingTime, formatReadingTime } from '@/utils/readingTime'
import SEO from '@/components/SEO'
import PostCard from '@/components/PostCard'
import AdSlot from '@/components/AdSlot'
import ShareButtons from '@/components/ShareButtons'
import AffiliateDisclosure from '@/components/AffiliateDisclosure'
import NotFound from './NotFound'

export default function BlogPost() {
  const { slug } = useParams()
  const [post, setPost] = useState(null)
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    async function load() {
      setLoading(true)
      setNotFound(false)
      try {
        const data = await getPostBySlug(slug)
        setPost(data)

        // Increment views
        incrementViews(data.id)

        // Load related posts
        if (data.category) {
          const relatedPosts = await getPostsByCategory(data.category, 3, data.slug)
          setRelated(relatedPosts)
        }
      } catch (err) {
        setNotFound(true)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [slug])

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="h-6 w-24 skeleton mb-4" />
        <div className="h-10 w-3/4 skeleton mb-4" />
        <div className="h-4 w-48 skeleton mb-8" />
        <div className="h-80 skeleton rounded-2xl mb-8" />
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-4 skeleton mb-3" style={{ width: `${85 + Math.random() * 15}%` }} />
        ))}
      </div>
    )
  }

  if (notFound || !post) return <NotFound />

  const readTime = calculateReadingTime(post.content)
  const publishedDate = post.published_at
    ? new Date(post.published_at).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : null
  const updatedDate = post.updated_at
    ? new Date(post.updated_at).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : null

  const rawContent = post.has_affiliate_links
    ? processAffiliateLinks(post.content)
    : post.content

  const processedContent = rawContent?.replace(/&nbsp;|\u00a0/g, ' ')

  return (
    <>
      <SEO
        title={post.meta_title || post.title}
        description={post.meta_description || post.excerpt}
        canonical={`/blog/${post.slug}`}
        ogImage={post.og_image_url || post.featured_image_url}
        ogType="article"
        article={{
          headline: post.title,
          image: post.featured_image_url,
          datePublished: post.published_at,
          dateModified: post.updated_at,
          author: 'BlogPress',
        }}
      />

      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        {/* Post header */}
        <header className="mb-8">
          {post.category && (
            <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-accent-50 text-accent-700 mb-4">
              {post.category}
            </span>
          )}
          <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight leading-tight">
            {post.title}
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-neutral-500">
            {publishedDate && <span>{publishedDate}</span>}
            {updatedDate && updatedDate !== publishedDate && (
              <>
                <span>·</span>
                <span>Updated {updatedDate}</span>
              </>
            )}
            <span>·</span>
            <span>{formatReadingTime(readTime)}</span>
          </div>
        </header>

        {/* Featured image */}
        {post.featured_image_url && (
          <div className="mb-8 rounded-2xl overflow-hidden">
            <img
              src={post.featured_image_url}
              alt={post.title}
              className="w-full h-auto object-cover"
            />
          </div>
        )}

        {/* Affiliate disclosure */}
        {post.has_affiliate_links && (
          <div className="mb-8">
            <AffiliateDisclosure />
          </div>
        )}

        {/* Ad: in-article-top */}
        <AdSlot placement="in-article-top" className="mb-8" />

        {/* Post content */}
        <div
          className="prose prose-lg max-w-none font-serif"
          dangerouslySetInnerHTML={{ __html: processedContent }}
        />

        {/* Ad: in-article-bottom */}
        <AdSlot placement="in-article-bottom" className="mt-8" />

        {/* Share buttons */}
        <div className="mt-10 pt-6 border-t border-neutral-200">
          <ShareButtons url={`/blog/${post.slug}`} title={post.title} />
        </div>
      </article>

      {/* Related posts */}
      {related.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-12">
          <h2 className="text-2xl font-bold text-neutral-900 mb-6">Related Posts</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {related.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        </section>
      )}

      {/* Ad: footer */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-12">
        <AdSlot placement="footer" />
      </div>
    </>
  )
}
