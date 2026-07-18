import { useState, useEffect, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import ReactQuill from 'react-quill-new'
import 'react-quill-new/dist/quill.snow.css'
import { getPostById, createPost, updatePost, deletePost } from '@/lib/posts'
import ImageUploader from '@/components/ImageUploader'
import ConfirmDialog from '@/components/ConfirmDialog'

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
}

const CATEGORIES = ['Technology', 'Lifestyle', 'Business', 'Health', 'Travel', 'Finance', 'Food', 'Education']

const quillModules = {
  toolbar: [
    [{ header: [2, 3, 4, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ list: 'ordered' }, { list: 'bullet' }],
    ['blockquote', 'link', 'image'],
    ['clean'],
  ],
}

export default function BlogEditor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEditing = Boolean(id)

  const [form, setForm] = useState({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    featured_image_url: '',
    category: '',
    tags: '',
    meta_title: '',
    meta_description: '',
    og_image_url: '',
    has_affiliate_links: false,
    status: 'draft',
    published_at: null,
  })

  const [loading, setLoading] = useState(isEditing)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [showSeo, setShowSeo] = useState(false)
  const [showDelete, setShowDelete] = useState(false)
  const [autoSlug, setAutoSlug] = useState(true)

  useEffect(() => {
    if (!isEditing) return
    async function loadPost() {
      try {
        const post = await getPostById(id)
        setForm({
          ...post,
          tags: post.tags ? post.tags.join(', ') : '',
        })
        setAutoSlug(false)
      } catch (err) {
        setError('Failed to load post.')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    loadPost()
  }, [id, isEditing])

  // Auto-generate slug from title
  useEffect(() => {
    if (autoSlug && form.title) {
      setForm((prev) => ({ ...prev, slug: slugify(prev.title) }))
    }
  }, [form.title, autoSlug])

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleSlugChange = (value) => {
    setAutoSlug(false)
    handleChange('slug', slugify(value))
  }

  const handleSave = async (status = form.status) => {
    if (!form.title.trim()) {
      setError('Title is required.')
      return
    }
    if (!form.slug.trim()) {
      setError('Slug is required.')
      return
    }

    setError('')
    setSaving(true)

    const postData = {
      ...form,
      status,
      tags: form.tags
        ? form.tags.split(',').map((t) => t.trim()).filter(Boolean)
        : [],
    }

    try {
      if (isEditing) {
        await updatePost(id, postData)
      } else {
        const created = await createPost(postData)
        navigate(`/admin/blogs/${created.id}/edit`, { replace: true })
      }
      setError('')
    } catch (err) {
      setError(err.message || 'Failed to save post.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    try {
      await deletePost(id)
      navigate('/admin/blogs')
    } catch (err) {
      setError('Failed to delete post.')
    }
  }

  const metaDescLength = form.meta_description?.length || 0

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-64 skeleton" />
        <div className="h-12 skeleton rounded-xl" />
        <div className="h-64 skeleton rounded-xl" />
      </div>
    )
  }

  return (
    <div className="max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-neutral-900">
          {isEditing ? 'Edit Post' : 'New Post'}
        </h1>
        <div className="flex gap-2">
          {isEditing && (
            <button
              onClick={() => setShowDelete(true)}
              className="px-4 py-2 rounded-xl text-sm font-medium text-red-500 border border-red-200 hover:bg-red-50 transition-colors"
            >
              Delete
            </button>
          )}
          <button
            onClick={() => handleSave('draft')}
            disabled={saving}
            className="px-4 py-2 rounded-xl text-sm font-medium text-neutral-700 border border-neutral-200 hover:bg-neutral-50 transition-colors disabled:opacity-50"
          >
            Save Draft
          </button>
          <button
            onClick={() => handleSave('published')}
            disabled={saving}
            className="px-5 py-2 rounded-xl text-sm font-medium text-white bg-accent-600 hover:bg-accent-700 transition-colors disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Publish'}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="space-y-6">
        {/* Title */}
        <div>
          <input
            type="text"
            value={form.title}
            onChange={(e) => handleChange('title', e.target.value)}
            placeholder="Post title..."
            className="w-full px-0 py-2 text-3xl font-bold text-neutral-900 placeholder-neutral-300 border-0 border-b-2 border-neutral-100 focus:border-accent-400 focus:outline-none focus:ring-0 transition-colors bg-transparent"
          />
        </div>

        {/* Slug */}
        <div>
          <label className="block text-sm font-medium text-neutral-500 mb-1">Slug</label>
          <div className="flex items-center gap-2">
            <span className="text-sm text-neutral-400">/blog/</span>
            <input
              type="text"
              value={form.slug}
              onChange={(e) => handleSlugChange(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-accent-200 focus:border-accent-400 transition-all"
            />
          </div>
        </div>

        {/* Category + Tags row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1.5">Category</label>
            <select
              value={form.category}
              onChange={(e) => handleChange('category', e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-accent-200 focus:border-accent-400 transition-all bg-white"
            >
              <option value="">Select category</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1.5">Tags</label>
            <input
              type="text"
              value={form.tags}
              onChange={(e) => handleChange('tags', e.target.value)}
              placeholder="tag1, tag2, tag3"
              className="w-full px-3 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-accent-200 focus:border-accent-400 transition-all"
            />
          </div>
        </div>

        {/* Featured Image */}
        <ImageUploader
          bucket="post-images"
          currentUrl={form.featured_image_url}
          onUpload={(url) => handleChange('featured_image_url', url)}
          onRemove={() => handleChange('featured_image_url', '')}
          label="Featured Image"
        />

        {/* Excerpt */}
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-1.5">Excerpt</label>
          <textarea
            value={form.excerpt}
            onChange={(e) => handleChange('excerpt', e.target.value)}
            placeholder="A short summary for post cards and meta..."
            rows={3}
            className="w-full px-4 py-3 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-accent-200 focus:border-accent-400 transition-all resize-none"
          />
        </div>

        {/* Rich text editor */}
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-1.5">Content</label>
          <ReactQuill
            theme="snow"
            value={form.content}
            onChange={(value) => handleChange('content', value)}
            modules={quillModules}
            placeholder="Write your post content..."
          />
        </div>

        {/* Affiliate links toggle */}
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={form.has_affiliate_links}
            onChange={(e) => handleChange('has_affiliate_links', e.target.checked)}
            className="w-4 h-4 rounded border-neutral-300 text-accent-600 focus:ring-accent-500"
          />
          <span className="text-sm font-medium text-neutral-700">
            This post contains affiliate links
          </span>
        </label>

        {/* SEO panel */}
        <div className="border border-neutral-200 rounded-2xl overflow-hidden">
          <button
            onClick={() => setShowSeo(!showSeo)}
            className="w-full flex items-center justify-between px-5 py-3 bg-neutral-50 hover:bg-neutral-100 transition-colors"
          >
            <span className="text-sm font-medium text-neutral-700">SEO Settings</span>
            <svg className={`w-4 h-4 text-neutral-400 transition-transform ${showSeo ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {showSeo && (
            <div className="p-5 space-y-4 border-t border-neutral-200">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">Meta Title</label>
                <input
                  type="text"
                  value={form.meta_title}
                  onChange={(e) => handleChange('meta_title', e.target.value)}
                  placeholder={form.title || 'Defaults to post title'}
                  className="w-full px-3 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-accent-200 focus:border-accent-400 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                  Meta Description
                  <span className={`ml-2 text-xs ${metaDescLength > 160 ? 'text-red-500' : 'text-neutral-400'}`}>
                    {metaDescLength}/160
                  </span>
                </label>
                <textarea
                  value={form.meta_description}
                  onChange={(e) => handleChange('meta_description', e.target.value)}
                  placeholder={form.excerpt || 'Defaults to excerpt'}
                  rows={2}
                  className="w-full px-3 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-accent-200 focus:border-accent-400 transition-all resize-none"
                />
              </div>
              <ImageUploader
                bucket="post-images"
                currentUrl={form.og_image_url}
                onUpload={(url) => handleChange('og_image_url', url)}
                onRemove={() => handleChange('og_image_url', '')}
                label="OG Image (defaults to featured image)"
              />
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={showDelete}
        title="Delete Post"
        message="Are you sure you want to delete this post? This cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setShowDelete(false)}
      />
    </div>
  )
}
