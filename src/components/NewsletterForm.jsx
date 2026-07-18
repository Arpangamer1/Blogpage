import { useState } from 'react'
import { subscribe } from '@/lib/subscribers'

export default function NewsletterForm({ variant = 'default' }) {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle') // idle | loading | success | error
  const [message, setMessage] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email.trim()) return

    setStatus('loading')
    try {
      await subscribe(email.trim())
      setStatus('success')
      setMessage('You\'re subscribed! 🎉')
      setEmail('')
      setTimeout(() => setStatus('idle'), 4000)
    } catch (err) {
      setStatus('error')
      setMessage(err.message || 'Something went wrong. Please try again.')
      setTimeout(() => setStatus('idle'), 4000)
    }
  }

  const isFooter = variant === 'footer'

  return (
    <form onSubmit={handleSubmit} className="relative">
      <div className={`flex gap-2 ${isFooter ? 'flex-col sm:flex-row' : ''}`}>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          required
          className={`flex-1 px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 transition-all ${
            isFooter
              ? 'bg-neutral-800 border border-neutral-700 text-white placeholder-neutral-500 focus:ring-accent-500 focus:border-accent-500'
              : 'bg-white border border-neutral-200 text-neutral-900 placeholder-neutral-400 focus:ring-accent-200 focus:border-accent-400'
          }`}
        />
        <button
          type="submit"
          disabled={status === 'loading'}
          className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all disabled:opacity-50 ${
            isFooter
              ? 'bg-accent-600 text-white hover:bg-accent-500'
              : 'bg-accent-600 text-white hover:bg-accent-700 shadow-sm hover:shadow-md'
          }`}
        >
          {status === 'loading' ? 'Subscribing...' : 'Subscribe'}
        </button>
      </div>
      {status === 'success' && (
        <p className="mt-2 text-sm text-green-400 animate-pulse">{message}</p>
      )}
      {status === 'error' && (
        <p className="mt-2 text-sm text-red-400">{message}</p>
      )}
    </form>
  )
}
