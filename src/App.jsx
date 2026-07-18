import { Routes, Route } from 'react-router-dom'
import PublicLayout from '@/components/PublicLayout'
import ProtectedRoute from '@/admin/components/ProtectedRoute'
import AdminLayout from '@/admin/components/AdminLayout'

// Public pages
import Home from '@/pages/Home'
import Blogs from '@/pages/Blogs'
import BlogPost from '@/pages/BlogPost'
import About from '@/pages/About'
import Contact from '@/pages/Contact'
import NotFound from '@/pages/NotFound'

// Admin pages
import Login from '@/admin/pages/Login'
import Dashboard from '@/admin/pages/Dashboard'
import ManageBlogs from '@/admin/pages/ManageBlogs'
import BlogEditor from '@/admin/pages/BlogEditor'
import ManageAds from '@/admin/pages/ManageAds'
import AdEditor from '@/admin/pages/AdEditor'
import Settings from '@/admin/pages/Settings'

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/blog" element={<Blogs />} />
        <Route path="/blog/:slug" element={<BlogPost />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Admin login (no layout wrapper) */}
      <Route path="/admin/login" element={<Login />} />

      {/* Protected admin routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="blogs" element={<ManageBlogs />} />
        <Route path="blogs/new" element={<BlogEditor />} />
        <Route path="blogs/:id/edit" element={<BlogEditor />} />
        <Route path="ads" element={<ManageAds />} />
        <Route path="ads/new" element={<AdEditor />} />
        <Route path="ads/:id/edit" element={<AdEditor />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  )
}
