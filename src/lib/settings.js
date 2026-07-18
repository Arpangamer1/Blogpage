import { supabase } from './supabaseClient'

/**
 * Get a single setting by key.
 */
export async function getSetting(key) {
  const { data, error } = await supabase
    .from('settings')
    .select('value')
    .eq('key', key)
    .single()

  if (error && error.code !== 'PGRST116') throw error // PGRST116 = row not found
  return data?.value || null
}

/**
 * Get multiple settings by keys. Returns an object { key: value }.
 */
export async function getSettings(keys) {
  const { data, error } = await supabase
    .from('settings')
    .select('key, value')
    .in('key', keys)

  if (error) throw error

  const result = {}
  for (const row of data || []) {
    result[row.key] = row.value
  }
  return result
}

/**
 * Get all settings. Returns an object { key: value }.
 */
export async function getAllSettings() {
  const { data, error } = await supabase
    .from('settings')
    .select('key, value')

  if (error) throw error

  const result = {}
  for (const row of data || []) {
    result[row.key] = row.value
  }
  return result
}

/**
 * Set a single setting (upsert).
 */
export async function setSetting(key, value) {
  const { error } = await supabase
    .from('settings')
    .upsert({ key, value }, { onConflict: 'key' })

  if (error) throw error
}

/**
 * Set multiple settings at once (upsert).
 * @param {Array<{key: string, value: string}>} entries
 */
export async function setSettings(entries) {
  const { error } = await supabase
    .from('settings')
    .upsert(entries, { onConflict: 'key' })

  if (error) throw error
}
