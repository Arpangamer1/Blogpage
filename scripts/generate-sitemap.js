/**
 * Sitemap generator — run as postbuild script.
 * Queries Supabase for all published posts and generates dist/sitemap.xml.
 *
 * Usage: node scripts/generate-sitemap.js
 */

import { createClient } from '@supabase/supabase-js'
import { writeFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))

const supabaseUrl = process.env.VITE_SUPABASE_URL
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY
const siteUrl = process.env.VITE_SITE_URL || 'https://yourblog.netlify.app'

if (!supabaseUrl || !supabaseKey) {
  console.warn('Supabase credentials not found. Generating sitemap with static pages only.')
}

async function generateSitemap() {
  const staticPages = [
    { url: '/', priority: '1.0', changefreq: 'daily' },
    { url: '/blog', priority: '0.9', changefreq: 'daily' },
    { url: '/about', priority: '0.5', changefreq: 'monthly' },
    { url: '/contact', priority: '0.5', changefreq: 'monthly' },
  ]

  let postPages = []

  if (supabaseUrl && supabaseKey) {
    try {
      const supabase = createClient(supabaseUrl, supabaseKey)
      const { data, error } = await supabase
        .from('posts')
        .select('slug, updated_at')
        .eq('status', 'published')

      if (error) throw error

      postPages = (data || []).map((post) => ({
        url: `/blog/${post.slug}`,
        lastmod: post.updated_at ? new Date(post.updated_at).toISOString().split('T')[0] : undefined,
        priority: '0.7',
        changefreq: 'weekly',
      }))

      console.log(`Found ${postPages.length} published posts.`)
    } catch (err) {
      console.error('Failed to fetch posts for sitemap:', err.message)
    }
  }

  const allPages = [...staticPages, ...postPages]

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allPages
  .map(
    (page) => `  <url>
    <loc>${siteUrl}${page.url}</loc>
    ${page.lastmod ? `<lastmod>${page.lastmod}</lastmod>` : ''}
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`

  const distPath = resolve(__dirname, '..', 'dist', 'sitemap.xml')
  writeFileSync(distPath, xml, 'utf-8')
  console.log(`Sitemap written to ${distPath}`)
}

generateSitemap()
