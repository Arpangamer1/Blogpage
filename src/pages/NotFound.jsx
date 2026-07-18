import { Link } from 'react-router-dom'
import SEO from '@/components/SEO'

export default function NotFound() {
  return (
    <>
      <SEO title="Page Not Found" description="The page you're looking for doesn't exist." />

      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-7xl font-extrabold text-accent-200">404</p>
          <h1 className="mt-4 text-2xl font-bold text-neutral-900">Page not found</h1>
          <p className="mt-2 text-neutral-500">
            The page you're looking for doesn't exist or has been moved.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Link
              to="/"
              className="px-5 py-2.5 rounded-xl text-sm font-medium bg-accent-600 text-white hover:bg-accent-700 transition-colors"
            >
              Go Home
            </Link>
            <Link
              to="/blog"
              className="px-5 py-2.5 rounded-xl text-sm font-medium text-neutral-600 border border-neutral-200 hover:bg-neutral-50 transition-colors"
            >
              Browse Blog
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}
