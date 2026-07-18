import { supabase } from './supabaseClient'

/**
 * Subscribe an email to the newsletter (public).
 */
export async function subscribe(email) {
  const { error } = await supabase
    .from('subscribers')
    .insert([{ email }])

  if (error) {
    if (error.code === '23505') {
      // Unique violation — already subscribed
      throw new Error('This email is already subscribed.')
    }
    throw error
  }
}

/**
 * Get all subscribers (admin).
 */
export async function getSubscribers() {
  const { data, error } = await supabase
    .from('subscribers')
    .select('*')
    .order('subscribed_at', { ascending: false })

  if (error) throw error
  return data
}

/**
 * Get subscriber count.
 */
export async function getSubscriberCount() {
  const { count, error } = await supabase
    .from('subscribers')
    .select('*', { count: 'exact', head: true })

  if (error) throw error
  return count || 0
}
