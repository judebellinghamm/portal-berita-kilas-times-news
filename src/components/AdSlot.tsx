import Link from 'next/link'
import type { Ad } from '@/payload-types'

type AdVariant = 'leaderboard' | 'box' | 'billboard' | 'compact'

const VARIANT_CONFIG: Record<
  AdVariant,
  {
    wrapperClass: string
    boxClass: string
    imgClass: string
    sizeText: string
  }
> = {
  leaderboard: {
    wrapperClass: 'w-full',
    boxClass: 'h-20 sm:h-24 px-4',
    imgClass: 'w-full h-20 sm:h-24 object-cover',
    sizeText: 'Top Leaderboard • 970 × 90',
  },
  box: {
    wrapperClass: 'w-full max-w-[340px] mx-auto lg:max-w-none',
    boxClass: 'aspect-[6/5] min-h-[250px] p-5',
    imgClass: 'w-full aspect-[6/5] object-cover',
    sizeText: 'Medium Rectangle • 300 × 250',
  },
  billboard: {
    wrapperClass: 'w-full',
    boxClass: 'h-44 sm:h-60 px-6',
    imgClass: 'w-full h-44 sm:h-60 object-cover',
    sizeText: 'Showcase Billboard • 970 × 250',
  },
  compact: {
    wrapperClass: 'w-full max-w-lg mx-auto',
    boxClass: 'h-16 px-4',
    imgClass: 'w-full h-16 object-cover',
    sizeText: 'Compact Banner • 468 × 60',
  },
}

export default function AdSlot({ ad, variant = 'leaderboard' }: { ad?: Ad; variant?: AdVariant }) {
  const cfg = VARIANT_CONFIG[variant]

  const imageUrl =
    ad?.bannerImage && typeof ad.bannerImage === 'object' && ad.bannerImage.url
      ? ad.bannerImage.url
      : null

  return (
    <div className={cfg.wrapperClass}>
      <div className="flex items-center justify-center gap-2 mb-1.5">
        <span className="h-[1px] flex-1 bg-zinc-200" />
        <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-zinc-400">
          Advertisement
        </span>
        <span className="h-[1px] flex-1 bg-zinc-200" />
      </div>

      {ad && imageUrl ? (
        <Link
          href={ad.targetUrl || '#'}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full overflow-hidden border border-zinc-200 bg-zinc-100 hover:opacity-95 transition"
        >
          <img src={imageUrl} alt={ad.title} className={cfg.imgClass} />
        </Link>
      ) : (
        <Link
          href="/admin/collections/ads"
          className={`flex flex-col items-center justify-center w-full bg-zinc-100/80 border border-dashed border-zinc-300 text-center hover:bg-zinc-100 transition group ${cfg.boxClass}`}
        >
          <p className="font-serif text-xs sm:text-sm font-bold text-zinc-700 group-hover:text-red-600 transition">
            Space Iklan — Kilas Times Ads
          </p>
          <p className="text-[10px] sm:text-[11px] text-zinc-500 mt-0.5">
            {cfg.sizeText} • Klik untuk pasang banner
          </p>
        </Link>
      )}
    </div>
  )
}
