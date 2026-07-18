/**
 * Calculate estimated reading time from HTML content.
 * @param {string} html — HTML content string
 * @returns {number} minutes
 */
export function calculateReadingTime(html) {
  if (!html) return 1
  // Strip HTML tags and get plain text
  const text = html.replace(/<[^>]*>/g, '')
  const words = text.trim().split(/\s+/).filter(Boolean).length
  const minutes = Math.ceil(words / 200) // ~200 words per minute
  return Math.max(1, minutes)
}

/**
 * Format reading time for display.
 * @param {number} minutes
 * @returns {string}
 */
export function formatReadingTime(minutes) {
  return `${minutes} min read`
}
