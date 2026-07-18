import { supabase } from './supabaseClient'

/**
 * Upload an image to a Supabase Storage bucket.
 * @param {string} bucket — bucket name (e.g. 'post-images', 'ad-images', 'site-assets')
 * @param {File} file — the file to upload
 * @param {string} [path] — optional custom path within the bucket
 * @returns {string} publicUrl
 */
export async function uploadImage(bucket, file, path = null) {
  const ext = file.name.split('.').pop()
  const fileName = path || `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`

  const { error } = await supabase.storage
    .from(bucket)
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false,
    })

  if (error) throw error

  return getPublicUrl(bucket, fileName)
}

/**
 * Get the public URL for a file in a bucket.
 */
export function getPublicUrl(bucket, path) {
  const { data } = supabase.storage
    .from(bucket)
    .getPublicUrl(path)

  return data.publicUrl
}

/**
 * Delete a file from a bucket.
 */
export async function deleteImage(bucket, path) {
  const { error } = await supabase.storage
    .from(bucket)
    .remove([path])

  if (error) throw error
}
