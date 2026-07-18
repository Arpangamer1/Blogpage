/**
 * Process HTML content to add rel="sponsored nofollow noopener" and target="_blank"
 * to all external links (links that don't match the current site domain).
 * @param {string} html — rendered HTML string
 * @returns {string} processed HTML
 */
export function processAffiliateLinks(html) {
  if (!html) return ''

  const siteUrl = import.meta.env.VITE_SITE_URL || ''
  let siteDomain = ''
  try {
    siteDomain = new URL(siteUrl).hostname
  } catch (e) {
    // ignore
  }

  // Match all anchor tags and add rel attributes to external links
  return html.replace(
    /<a\s+([^>]*?)href=["']([^"']+)["']([^>]*?)>/gi,
    (match, before, href, after) => {
      try {
        const url = new URL(href, siteUrl || 'https://example.com')
        const isExternal = siteDomain
          ? url.hostname !== siteDomain
          : href.startsWith('http')

        if (isExternal) {
          // Remove any existing rel attribute
          const cleanBefore = before.replace(/rel=["'][^"']*["']\s*/gi, '')
          const cleanAfter = after.replace(/rel=["'][^"']*["']\s*/gi, '')

          return `<a ${cleanBefore}href="${href}"${cleanAfter} rel="sponsored nofollow noopener" target="_blank">`
        }
      } catch (e) {
        // Not a valid URL, leave as-is
      }
      return match
    }
  )
}
