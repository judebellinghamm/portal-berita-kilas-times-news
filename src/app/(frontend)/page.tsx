import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@payload-config'
import Navbar from '@/components/Navbar'
import AdSlot from '@/components/AdSlot'
import type { Article, Media } from '@/payload-types'

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>
}) {
  const { category } = await searchParams
  const activeCategory = category && category !== 'Semua' ? category : undefined

  const payload = await getPayload({ config })

  // 1. Ambil artikel (terfilter kategori jika ada)
  const { docs: articles } = await payload.find({
    collection: 'articles',
    sort: '-createdAt',
    limit: 20,
    ...(activeCategory ? { where: { category: { equals: activeCategory } } } : {}),
  })

  // 2. Ambil berita Breaking News untuk ticker & Hero Utama
  const { docs: breakingNews } = await payload.find({
    collection: 'articles',
    where: { isBreaking: { equals: true } },
    sort: '-createdAt',
    limit: 5,
  })

  // 3. Ambil semua iklan aktif dari CMS
  const { docs: activeAds } = await payload.find({
    collection: 'ads',
    where: { isActive: { equals: true } },
    sort: '-createdAt',
    limit: 10,
  })

  const topAd = activeAds.find((ad) => ad.placement === 'leaderboard')
  const sidebarAd = activeAds.find((ad) => ad.placement === 'sidebar-box')
  const billboardAd = activeAds.find((ad) => ad.placement === 'billboard')
  const compactAd = activeAds.find((ad) => ad.placement === 'compact-bottom')

  const getImageUrl = (cover: number | Media | null | undefined) => {
    if (cover && typeof cover === 'object' && cover.url) return cover.url
    return 'https://placehold.co/800x500/e4e4e7/52525b?text=Kilas+Times'
  }

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })

  // Prioritaskan berita Breaking News sebagai Hero Utama; jika tidak ada, pakai yang terbaru
  const heroMain = breakingNews[0] || articles[0]

  // Saring artikel lain agar Hero Utama tidak muncul dobel di slot sebelahnya
  const remainingArticles = heroMain ? articles.filter((item) => item.id !== heroMain.id) : articles

  const pickFromRemaining = (start: number, count: number): Article[] => {
    if (remainingArticles.length === 0) return []
    const result: Article[] = []
    for (let i = 0; i < count; i++) {
      result.push(remainingArticles[(start + i) % remainingArticles.length])
    }
    return result
  }

  const heroSide = pickFromRemaining(0, 3)
  const latestNews = pickFromRemaining(3, 4)
  const editorsPick = pickFromRemaining(1, 2)
  const mostReadMain = remainingArticles[2] || articles[0]
  const mostReadSide = pickFromRemaining(4, 3)
  const weeklyHighlight = pickFromRemaining(6, 3)

  const tickerList = breakingNews.length > 0 ? breakingNews : articles.slice(0, 3)

  return (
    <div className="min-h-screen w-full max-w-[100vw] overflow-x-clip bg-white text-zinc-900 font-sans antialiased">
      {/* 1. Top Dark Utility Bar */}
      <div className="bg-[#1c1c1e] text-zinc-300 text-[11px] border-b border-zinc-800">
        <div className="max-w-6xl mx-auto px-4 h-8 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex items-center gap-1.5 font-medium text-white whitespace-nowrap">
              <span>🇮🇩</span> Indonesia (ID)
            </span>
            <span className="hidden md:inline text-zinc-400 truncate">redaksi@kilastimes.id</span>
          </div>

          <div className="flex items-center gap-3 font-semibold tracking-wider uppercase shrink-0">
            <Link href="/admin" className="hover:text-white transition">
              Subscribe
            </Link>
            <span className="flex items-center gap-1.5 text-white">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
              Live
            </span>
            <span className="hidden sm:inline-block bg-zinc-800 text-zinc-200 px-2 py-0.5 rounded text-[10px] border border-zinc-700">
              Editorial
            </span>
          </div>
        </div>
      </div>

      {/* 2. Main Editorial Masthead */}
      <Navbar activeCategory={activeCategory} />

      {/* 3. News Update Ticker Bar */}
      {tickerList.length > 0 && (
        <div className="max-w-6xl mx-auto px-4 pt-4">
          <div className="bg-zinc-100 border border-zinc-200/80 px-3 py-2 flex items-center gap-2.5 overflow-hidden">
            <span className="text-red-600 font-bold text-xs whitespace-nowrap shrink-0">
              News Update:
            </span>
            <div className="overflow-hidden flex-1 min-w-0">
              <div className="animate-marquee gap-6 text-xs text-zinc-700 font-medium">
                {[...tickerList, ...tickerList].map((item, idx) => (
                  <Link
                    key={`${item.id}-${idx}`}
                    href={`/artikel/${item.slug}`}
                    className="hover:text-red-600 whitespace-nowrap shrink-0 flex items-center gap-2"
                  >
                    <span>{item.title}</span>
                    <span className="text-red-600 font-bold">•</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-6 sm:py-8 space-y-10 sm:space-y-12">
        {/* SLOT 1: Top Leaderboard (970x90) */}
        <AdSlot ad={topAd} variant="leaderboard" />

        {articles.length === 0 ? (
          <p className="text-center text-zinc-500 py-20">Belum ada berita di kategori ini.</p>
        ) : activeCategory ? (
          /* TAMPILAN FILTER KATEGORI */
          <>
            <section>
              <div className="flex items-center justify-between pb-3 mb-6 border-b border-zinc-200">
                <div className="flex items-center gap-2.5">
                  <span className="w-1.5 h-6 bg-red-600 inline-block" />
                  <h1 className="font-serif text-xl sm:text-2xl font-bold text-zinc-950">
                    Kategori: {activeCategory}
                  </h1>
                </div>
                <span className="text-xs text-zinc-500">{articles.length} artikel</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {articles.map((item) => (
                  <Link
                    key={item.id}
                    href={`/artikel/${item.slug}`}
                    className="group block min-w-0"
                  >
                    <div className="aspect-[16/10] overflow-hidden bg-zinc-100 mb-3">
                      <img
                        src={getImageUrl(item.coverImage)}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-300"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      {item.isBreaking && (
                        <span className="bg-red-600 text-white text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-0.5">
                          Breaking
                        </span>
                      )}
                      <span className="text-[11px] font-semibold text-red-600 uppercase tracking-wide">
                        {item.category}
                      </span>
                    </div>
                    <h2 className="font-serif text-lg font-bold leading-snug text-zinc-950 mt-1 mb-2 group-hover:text-red-600 transition">
                      {item.title}
                    </h2>
                    <p className="text-zinc-600 text-xs leading-relaxed line-clamp-2 mb-2">
                      {item.excerpt}
                    </p>
                    <span className="text-[11px] text-zinc-400">{formatDate(item.createdAt)}</span>
                  </Link>
                ))}
              </div>
            </section>

            {/* SLOT 4: Compact Bottom */}
            <AdSlot ad={compactAd} variant="compact" />
          </>
        ) : (
          /* TAMPILAN BERANDA UTAMA */
          <>
            {/* 4. HERO SECTION */}
            {heroMain && (
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-7 items-start pb-8 sm:pb-10 border-b border-zinc-200">
                <Link
                  href={`/artikel/${heroMain.slug}`}
                  className="lg:col-span-7 group block min-w-0"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-zinc-100 mb-3">
                    <img
                      src={getImageUrl(heroMain.coverImage)}
                      alt={heroMain.title}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition duration-300"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    {heroMain.isBreaking && (
                      <span className="bg-red-600 text-white text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5">
                        Breaking News
                      </span>
                    )}
                    <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wide">
                      {heroMain.category}
                    </span>
                  </div>
                  <h1 className="font-serif text-xl sm:text-[28px] font-bold leading-snug text-zinc-950 mt-1.5 mb-2 group-hover:text-red-600 transition">
                    {heroMain.title}
                  </h1>
                  <p className="text-zinc-600 text-xs sm:text-sm leading-relaxed line-clamp-2 mb-2">
                    {heroMain.excerpt}
                  </p>
                  <span className="text-[11px] text-zinc-400">
                    {formatDate(heroMain.createdAt)}
                  </span>
                </Link>

                <div className="lg:col-span-5 flex flex-col gap-4 min-w-0">
                  {heroSide.map((item, idx) => (
                    <Link
                      key={`hero-side-${item.id}-${idx}`}
                      href={`/artikel/${item.slug}`}
                      className="group grid grid-cols-12 gap-3.5 items-start pt-4 first:pt-0 border-t first:border-t-0 border-zinc-100"
                    >
                      <div className="col-span-4 sm:col-span-5 aspect-[4/3] overflow-hidden bg-zinc-100">
                        <img
                          src={getImageUrl(item.coverImage)}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        />
                      </div>
                      <div className="col-span-8 sm:col-span-7 min-w-0">
                        <div className="flex items-center gap-1.5">
                          {item.isBreaking && (
                            <span className="bg-red-600 text-white text-[9px] font-extrabold uppercase px-1.5 py-0.2">
                              Breaking
                            </span>
                          )}
                          <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wide block">
                            {item.category}
                          </span>
                        </div>
                        <h2 className="font-serif text-sm sm:text-[15px] font-bold leading-snug text-zinc-950 mt-0.5 mb-1 line-clamp-2 group-hover:text-red-600 transition">
                          {item.title}
                        </h2>
                        <p className="hidden sm:line-clamp-2 text-zinc-500 text-[11px] leading-relaxed mb-1">
                          {item.excerpt}
                        </p>
                        <span className="text-[10px] text-zinc-400 block">
                          {formatDate(item.createdAt)}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* 5. LATEST NEWS + SIDEBAR BOX AD (8 : 4 Split) */}
            <section className="pb-8 sm:pb-10 border-b border-zinc-200">
              <div className="flex items-center justify-between mb-4 sm:mb-5">
                <h2 className="font-serif text-lg sm:text-xl font-bold text-zinc-950">
                  Latest News
                </h2>
                <Link href="/" className="text-xs font-semibold text-red-600 hover:underline">
                  See all
                </Link>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
                {/* Kiri 8 Kolom: Grid 2x2 Berita */}
                <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {latestNews.map((item, idx) => (
                    <Link
                      key={`latest-${item.id}-${idx}`}
                      href={`/artikel/${item.slug}`}
                      className="group block min-w-0"
                    >
                      <div className="aspect-[16/10] overflow-hidden bg-zinc-100 mb-2.5">
                        <img
                          src={getImageUrl(item.coverImage)}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-300"
                        />
                      </div>
                      <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wide">
                        {item.category}
                      </span>
                      <h3 className="font-serif text-base font-bold leading-snug text-zinc-950 mt-1 mb-1.5 line-clamp-2 group-hover:text-red-600 transition">
                        {item.title}
                      </h3>
                      <p className="text-zinc-600 text-xs leading-relaxed line-clamp-2 mb-1.5">
                        {item.excerpt}
                      </p>
                      <span className="text-[11px] text-zinc-400">
                        {formatDate(item.createdAt)}
                      </span>
                    </Link>
                  ))}
                </div>

                {/* Kanan 4 Kolom: SLOT 2 (Sidebar Box 300x250) + Editor's Pick */}
                <aside className="lg:col-span-4 space-y-6 lg:border-l lg:border-zinc-200 lg:pl-6">
                  <AdSlot ad={sidebarAd} variant="box" />

                  <div className="pt-4 border-t border-zinc-200">
                    <h3 className="font-serif text-sm font-bold uppercase tracking-wider text-zinc-950 mb-3">
                      Editor&apos;s Pick
                    </h3>
                    <div className="space-y-3.5">
                      {editorsPick.map((item, idx) => (
                        <Link
                          key={`pick-${item.id}-${idx}`}
                          href={`/artikel/${item.slug}`}
                          className="group flex gap-3 items-start"
                        >
                          <span className="font-serif text-xl font-black text-zinc-300 group-hover:text-red-600 transition">
                            0{idx + 1}
                          </span>
                          <div className="min-w-0">
                            <span className="text-[10px] font-bold text-red-600 uppercase">
                              {item.category}
                            </span>
                            <h4 className="font-serif text-sm font-bold leading-snug text-zinc-900 line-clamp-2 group-hover:text-red-600 transition">
                              {item.title}
                            </h4>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                </aside>
              </div>
            </section>

            {/* 6. MOST READ */}
            {mostReadMain && (
              <section className="pb-8 sm:pb-10 border-b border-zinc-200">
                <div className="flex items-center justify-between mb-4 sm:mb-5">
                  <h2 className="font-serif text-lg sm:text-xl font-bold text-zinc-950">
                    Most Read
                  </h2>
                  <Link href="/" className="text-xs font-semibold text-red-600 hover:underline">
                    See all
                  </Link>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-7 items-start">
                  <Link
                    href={`/artikel/${mostReadMain.slug}`}
                    className="lg:col-span-7 group block min-w-0"
                  >
                    <div className="aspect-[16/10] overflow-hidden bg-zinc-100 mb-3">
                      <img
                        src={getImageUrl(mostReadMain.coverImage)}
                        alt={mostReadMain.title}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition duration-300"
                      />
                    </div>
                    <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wide">
                      {mostReadMain.category}
                    </span>
                    <h3 className="font-serif text-xl sm:text-2xl font-bold leading-snug text-zinc-950 mt-1 mb-2 group-hover:text-red-600 transition">
                      {mostReadMain.title}
                    </h3>
                    <p className="text-zinc-600 text-xs sm:text-sm leading-relaxed line-clamp-2 mb-2">
                      {mostReadMain.excerpt}
                    </p>
                    <span className="text-[11px] text-zinc-400">
                      {formatDate(mostReadMain.createdAt)}
                    </span>
                  </Link>

                  <div className="lg:col-span-5 flex flex-col gap-4 min-w-0">
                    {mostReadSide.map((item, idx) => (
                      <Link
                        key={`most-side-${item.id}-${idx}`}
                        href={`/artikel/${item.slug}`}
                        className="group grid grid-cols-12 gap-3.5 items-start pt-4 first:pt-0 border-t first:border-t-0 border-zinc-100"
                      >
                        <div className="col-span-4 sm:col-span-5 aspect-[4/3] overflow-hidden bg-zinc-100">
                          <img
                            src={getImageUrl(item.coverImage)}
                            alt={item.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                          />
                        </div>
                        <div className="col-span-8 sm:col-span-7 min-w-0">
                          <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wide block">
                            {item.category}
                          </span>
                          <h4 className="font-serif text-sm sm:text-[15px] font-bold leading-snug text-zinc-950 mt-0.5 mb-1 line-clamp-2 group-hover:text-red-600 transition">
                            {item.title}
                          </h4>
                          <p className="hidden sm:line-clamp-2 text-zinc-500 text-[11px] leading-relaxed mb-1">
                            {item.excerpt}
                          </p>
                          <span className="text-[10px] text-zinc-400 block">
                            {formatDate(item.createdAt)}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* SLOT 3: Mid-Page Billboard (970x250) */}
            <AdSlot ad={billboardAd} variant="billboard" />

            {/* 7. WEEKLY HIGHLIGHT */}
            <section className="pb-8 sm:pb-10 border-b border-zinc-200">
              <div className="flex items-center justify-between mb-4 sm:mb-5">
                <h2 className="font-serif text-lg sm:text-xl font-bold text-zinc-950">
                  Weekly Highlight
                </h2>
                <Link href="/" className="text-xs font-semibold text-red-600 hover:underline">
                  See all
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {weeklyHighlight.map((item, idx) => (
                  <Link
                    key={`weekly-${item.id}-${idx}`}
                    href={`/artikel/${item.slug}`}
                    className="group block min-w-0"
                  >
                    <div className="aspect-[16/10] overflow-hidden bg-zinc-100 mb-2.5">
                      <img
                        src={getImageUrl(item.coverImage)}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-300"
                      />
                    </div>
                    <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wide">
                      {item.category}
                    </span>
                    <h3 className="font-serif text-base font-bold leading-snug text-zinc-950 mt-1 mb-1.5 line-clamp-2 group-hover:text-red-600 transition">
                      {item.title}
                    </h3>
                    <p className="text-zinc-600 text-xs leading-relaxed line-clamp-2 mb-1.5">
                      {item.excerpt}
                    </p>
                    <span className="text-[11px] text-zinc-400">{formatDate(item.createdAt)}</span>
                  </Link>
                ))}
              </div>
            </section>

            {/* SLOT 4: Compact Footer Banner (468x60) */}
            <AdSlot ad={compactAd} variant="compact" />
          </>
        )}
      </main>

      {/* 8. Dark Editorial Footer */}
      <footer className="bg-[#1c1c1e] text-zinc-400 mt-12 sm:mt-16">
        <div className="max-w-6xl mx-auto px-4 py-10 sm:py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 border-b border-zinc-800">
          <div>
            <h4 className="text-white font-bold text-sm mb-3">Find us here</h4>
            <div className="flex items-center gap-3 text-xs font-bold text-white">
              <span className="w-7 h-7 bg-zinc-800 flex items-center justify-center rounded-sm">
                f
              </span>
              <span className="w-7 h-7 bg-zinc-800 flex items-center justify-center rounded-sm">
                in
              </span>
              <span className="w-7 h-7 bg-zinc-800 flex items-center justify-center rounded-sm">
                X
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-white font-bold text-sm mb-2">News Daily</h4>
            <p className="text-xs leading-relaxed">
              Dapatkan ringkasan berita pilihan Kilas Times News langsung di inbox Anda setiap pagi.
            </p>
          </div>

          <div>
            <h4 className="text-white font-bold text-sm mb-2">News App</h4>
            <p className="text-xs leading-relaxed">
              Baca liputan mendalam dan notifikasi breaking news lebih cepat melalui aplikasi mobile
              kami.
            </p>
          </div>

          <div className="text-xs space-y-1.5">
            <p className="text-zinc-300">Email: redaksi@kilastimes.id</p>
            <p>WhatsApp Redaksi: +62 812-0000-2026</p>
            <p>Jakarta Selatan, Indonesia</p>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between text-[11px] text-zinc-500 gap-2 text-center sm:text-left">
          <p>Copyright © 2026 Kilas Times News. All Rights Reserved.</p>
          <div className="flex items-center gap-4">
            <span>Terms of Service</span>
            <span>Privacy Policy</span>
            <span>Cookie Policy</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
