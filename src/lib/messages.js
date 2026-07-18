import { supabase } from './supabaseClient'

/**
 * Submit a contact form message (public).
 */
export async function submitMessage({ name, email, message }) {
  const { error } = await supabase
    .from('messages')
    .insert([{ name, email, message }])

  if (error) throw error
}

/**
 * Get all messages (admin).
 */
export async function getMessages() {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

/**
 * Mark a message as read.
 */
export async function markAsRead(id) {
  const { error } = await supabase
    .from('messages')
    .update({ read: true })
    .eq('id', id)

  if (error) throw error
}

/**
 * Get unread message count.
 */
export async function getUnreadCount() {
  const { count, error } = await supabase
    .from('messages')
    .select('*', { count: 'exact', head: true })
    .eq('read', false)

  if (error) throw error
  return count || 0
}
