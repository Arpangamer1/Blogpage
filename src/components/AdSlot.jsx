import { useEffect, useState, useRef } from 'react'
import { getEnabledAdsByPlacement } from '@/lib/ads'

/**
 * Ad slot component. Queries Supabase for enabled ad units matching the given placement
 * and renders them. Lazy-loads via IntersectionObserver.
 */
export default function AdSlot({ placement, className = '' }) {
  const [ads, setAds] = useState([])
  const [visible, setVisible] = useState(false)
  const ref = useRef(null)

  // Lazy-load: only fetch ads when slot enters viewport
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin: '200px' }
    )

    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!visible) return
    async function fetchAds() {
      try {
        const data = await getEnabledAdsByPlacement(placement)
        setAds(data)
      } catch (err) {
        console.warn(`Failed to load ads for placement "${placement}":`, err)
      }
    }
    fetchAds()
  }, [placement, visible])

  if (!visible || ads.length === 0) {
    return <div ref={ref} className={`min-h-[90px] ${className}`} />
  }

  return (
    <div ref={ref} className={`ad-slot ${className}`}>
      {ads.map((ad) => (
        <div key={ad.id} className="my-4">
          {ad.type === 'image_link' && ad.image_url ? (
            <a
              href={ad.link_url}
              target="_blank"
              rel="sponsored nofollow noopener"
              className="block rounded-xl overflow-hidden hover:opacity-90 transition-opacity"
            >
              <img
                src={ad.image_url}
                alt={ad.name}
                loading="lazy"
                className="w-full h-auto"
              />
            </a>
          ) : (ad.type === 'adsense' || ad.type === 'html') && ad.content ? (
            <div
              className="ad-content rounded-xl overflow-hidden"
              dangerouslySetInnerHTML={{ __html: ad.content }}
            />
          ) : null}
        </div>
      ))}
    </div>
  )
}
