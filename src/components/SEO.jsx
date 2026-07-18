import { Helmet } from 'react-helmet-async'

/**
 * SEO component using react-helmet-async.
 * Renders title, meta description, canonical, OG tags, Twitter cards, and optional JSON-LD.
 */
export default function SEO({
  title,
  description,
  canonical,
  ogImage,
  ogType = 'website',
  article = null, // { headline, image, datePublished, dateModified, author }
}) {
  const siteUrl = import.meta.env.VITE_SITE_URL || ''
  const fullTitle = title ? `${title} | BlogPress` : 'BlogPress'
  const canonicalUrl = canonical ? `${siteUrl}${canonical}` : siteUrl
  const ogImg = ogImage || `${siteUrl}/og-default.png`

  const jsonLd = article
    ? {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: article.headline,
        image: article.image,
        datePublished: article.datePublished,
        dateModified: article.dateModified,
        author: {
          '@type': 'Person',
          name: article.author || 'BlogPress',
        },
      }
    : null

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description || ''} />
      <link rel="canonical" href={canonicalUrl} />

      {/* Open Graph */}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description || ''} />
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={ogImg} />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description || ''} />
      <meta name="twitter:image" content={ogImg} />

      {/* JSON-LD */}
      {jsonLd && (
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      )}
    </Helmet>
  )
}
