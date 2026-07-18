import { supabase } from './supabaseClient'

const POSTS_PER_PAGE = 9

/**
 * Fetch published posts with pagination.
 */
export async function getPublishedPosts(page = 1, perPage = POSTS_PER_PAGE) {
  const from = (page - 1) * perPage
  const to = from + perPage - 1

  const { data, error, count } = await supabase
    .from('posts')
    .select('*', { count: 'exact' })
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .range(from, to)

  if (error) throw error
  return { posts: data, total: count }
}

/**
 * Fetch a single published post by slug.
 */
export async function getPostBySlug(slug) {
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .eq('slug', slug)
    .eq('status', 'published')
    .single()

  if (error) throw error
  return data
}

/**
 * Fetch published posts by category.
 */
export async function getPostsByCategory(category, limit = 3, excludeSlug = null) {
  let query = supabase
    .from('posts')
    .select('*')
    .eq('status', 'published')
    .eq('category', category)
    .order('published_at', { ascending: false })
    .limit(limit)

  if (excludeSlug) {
    query = query.neq('slug', excludeSlug)
  }

  const { data, error } = await query
  if (error) throw error
  return data
}

/**
 * Search published posts by title or tags.
 */
export async function searchPosts(query) {
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .eq('status', 'published')
    .or(`title.ilike.%${query}%,tags.cs.{${query}}`)
    .order('published_at', { ascending: false })

  if (error) throw error
  return data
}

/**
 * Fetch all unique categories from published posts.
 */
export async function getCategories() {
  const { data, error } = await supabase
    .from('posts')
    .select('category')
    .eq('status', 'published')
    .not('category', 'is', null)

  if (error) throw error
  const unique = [...new Set(data.map((p) => p.category).filter(Boolean))]
  return unique.sort()
}

/**
 * Increment view count for a post.
 */
export async function incrementViews(id) {
  const { error } = await supabase.rpc('increment_post_views', { post_id: id })
  // Fallback: if RPC doesn't exist, silently fail
  if (error) console.warn('Could not increment views:', error.message)
}

// ── Admin helpers (require authenticated session) ──

/**
 * Fetch all posts (including drafts) for admin.
 */
export async function getAllPosts() {
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

/**
 * Fetch a single post by ID (admin — includes drafts).
 */
export async function getPostById(id) {
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .eq('id', id)
    .single()

  if (error) throw error
  return data
}

/**
 * Create a new post.
 */
export async function createPost(postData) {
  const { data, error } = await supabase
    .from('posts')
    .insert([{
      ...postData,
      published_at: postData.status === 'published' ? new Date().toISOString() : null,
    }])
    .select()
    .single()

  if (error) throw error
  return data
}

/**
 * Update an existing post.
 */
export async function updatePost(id, postData) {
  const updates = {
    ...postData,
    updated_at: new Date().toISOString(),
  }

  // Set published_at on first publish
  if (postData.status === 'published' && !postData.published_at) {
    updates.published_at = new Date().toISOString()
  }

  const { data, error } = await supabase
    .from('posts')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data
}

/**
 * Delete a post by ID.
 */
export async function deletePost(id) {
  const { error } = await supabase
    .from('posts')
    .delete()
    .eq('id', id)

  if (error) throw error
}
