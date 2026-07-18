import { useState, useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { getSession, onAuthStateChange } from '@/lib/auth'

export default function ProtectedRoute({ children }) {
  const [session, setSession] = useState(undefined) // undefined = loading

  useEffect(() => {
    getSession().then((s) => setSession(s))

    const subscription = onAuthStateChange((s) => {
      setSession(s)
    })

    return () => subscription.unsubscribe()
  }, [])

  // Loading state
  if (session === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50">
        <div className="w-8 h-8 border-2 border-accent-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  // Not authenticated
  if (!session) {
    return <Navigate to="/admin/login" replace />
  }

  return children
}
