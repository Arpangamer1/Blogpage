import SEO from '@/components/SEO'
import { useSettings } from '@/contexts/SettingsContext'
import { Link } from 'react-router-dom'

export default function About() {
  const { settings } = useSettings()
  const disclosure = settings.affiliate_disclosure || ''

  return (
    <>
      <SEO
        title="About"
        description="Learn more about our blog, our mission, and our team."
        canonical="/about"
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <h1 className="text-3xl sm:text-4xl font-bold text-neutral-900">About</h1>

        {/* Author bio */}
        <section className="mt-8">
          <div className="flex items-start gap-6">
            <div className="flex-shrink-0 w-20 h-20 rounded-full bg-gradient-to-br from-accent-400 to-accent-600 flex items-center justify-center text-white text-2xl font-bold">
              {(settings.site_title || 'B')[0]}
            </div>
            <div>
              <h2 className="text-xl font-bold text-neutral-900">
                {settings.site_title || 'BlogPress'}
              </h2>
              <p className="mt-2 text-neutral-600 leading-relaxed">
                Welcome! We write about topics that matter — from technology and business to lifestyle and beyond.
                Our goal is to deliver insightful, well-researched content that helps you make better decisions.
              </p>
            </div>
          </div>
        </section>

        {/* Mission */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-neutral-900">Our Mission</h2>
          <p className="mt-3 text-neutral-600 leading-relaxed">
            We believe in the power of quality content. Every article we publish goes through careful research
            and editing to ensure accuracy and value. Whether you're looking for practical advice, in-depth analysis,
            or simply an interesting read, we've got you covered.
          </p>
        </section>

        {/* Affiliate disclosure */}
        {disclosure && (
          <section className="mt-12" id="disclosure">
            <h2 className="text-2xl font-bold text-neutral-900">Affiliate Disclosure</h2>
            <div className="mt-3 p-5 rounded-xl bg-neutral-50 border border-neutral-200">
              <p className="text-sm text-neutral-600 leading-relaxed">
                {disclosure}
              </p>
            </div>
          </section>
        )}

        {/* Contact CTA */}
        <section className="mt-12 p-8 rounded-2xl bg-accent-50 text-center">
          <h2 className="text-xl font-bold text-neutral-900">Get in Touch</h2>
          <p className="mt-2 text-neutral-600">
            Have a question, suggestion, or just want to say hello?
          </p>
          <Link
            to="/contact"
            className="inline-block mt-4 px-6 py-2.5 rounded-xl text-sm font-medium bg-accent-600 text-white hover:bg-accent-700 transition-colors"
          >
            Contact Us
          </Link>
        </section>
      </div>
    </>
  )
}
