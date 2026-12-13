'use client'

import { useState } from 'react'

export default function ShareButtons({ title }: { title: string }) {
  const [copied, setCopied] = useState(false)

  const handleShare = (platform: 'wa' | 'x' | 'fb') => {
    const url = typeof window !== 'undefined' ? window.location.href : ''
    const text = encodeURIComponent(title)
    const encodedUrl = encodeURIComponent(url)

    const links = {
      wa: `https://api.whatsapp.com/send?text=${text}%20-%20${encodedUrl}`,
      x: `https://twitter.com/intent/tweet?text=${text}&url=${encodedUrl}`,
      fb: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    }

    window.open(links[platform], '_blank', 'noopener,noreferrer')
  }

  const handleCopy = async () => {
    if (typeof window === 'undefined') return
    await navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mr-1">
        Bagikan:
      </span>
      <button
        type="button"
        onClick={() => handleShare('wa')}
        className="px-2.5 py-1 text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition cursor-pointer"
      >
        WhatsApp
      </button>
      <button
        type="button"
        onClick={() => handleShare('fb')}
        className="px-2.5 py-1 text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 transition cursor-pointer"
      >
        Facebook
      </button>
      <button
        type="button"
        onClick={() => handleShare('x')}
        className="px-2.5 py-1 text-xs font-semibold bg-zinc-900 text-white hover:bg-zinc-700 transition cursor-pointer"
      >
        X
      </button>
      <button
        type="button"
        onClick={handleCopy}
        className="px-2.5 py-1 text-xs font-semibold bg-zinc-100 text-zinc-700 border border-zinc-300 hover:bg-zinc-200 transition cursor-pointer"
      >
        {copied ? '✓ Tersalin' : 'Salin Link'}
      </button>
    </div>
  )
}
