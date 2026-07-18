import { supabase } from './supabaseClient'

/**
 * Fetch enabled ad units for a specific placement (public).
 */
export async function getEnabledAdsByPlacement(placement) {
  const { data, error } = await supabase
    .from('ad_units')
    .select('*')
    .eq('placement', placement)
    .eq('enabled', true)

  if (error) throw error
  return data || []
}

// ── Admin helpers ──

/**
 * Fetch all ad units (admin).
 */
export async function getAllAds() {
  const { data, error } = await supabase
    .from('ad_units')
    .select('*')
    .order('placement', { ascending: true })

  if (error) throw error
  return data
}

/**
 * Fetch a single ad unit by ID.
 */
export async function getAdById(id) {
  const { data, error } = await supabase
    .from('ad_units')
    .select('*')
    .eq('id', id)
    .single()

  if (error) throw error
  return data
}

/**
 * Create a new ad unit.
 */
export async function createAd(adData) {
  const { data, error } = await supabase
    .from('ad_units')
    .insert([adData])
    .select()
    .single()

  if (error) throw error
  return data
}

/**
 * Update an existing ad unit.
 */
export async function updateAd(id, adData) {
  const { data, error } = await supabase
    .from('ad_units')
    .update({ ...adData, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data
}

/**
 * Delete an ad unit.
 */
export async function deleteAd(id) {
  const { error } = await supabase
    .from('ad_units')
    .delete()
    .eq('id', id)

  if (error) throw error
}

/**
 * Toggle ad unit enabled/disabled.
 */
export async function toggleAd(id, enabled) {
  const { error } = await supabase
    .from('ad_units')
    .update({ enabled, updated_at: new Date().toISOString() })
    .eq('id', id)

  if (error) throw error
}
