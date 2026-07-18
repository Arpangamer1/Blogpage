import { useSettings } from '@/contexts/SettingsContext'

export default function AffiliateDisclosure() {
  const { settings } = useSettings()
  const text = settings.affiliate_disclosure || 'This post contains affiliate links. If you purchase through these links, we may earn a commission at no extra cost to you.'

  return (
    <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800">
      <svg className="w-5 h-5 mt-0.5 flex-shrink-0 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <p className="text-sm leading-relaxed">{text}</p>
    </div>
  )
}
