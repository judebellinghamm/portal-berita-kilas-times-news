import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import { RichText } from '@payloadcms/richtext-lexical/react'
import config from '@payload-config'
import Navbar from '@/components/Navbar'
import AdSlot from '@/components/AdSlot'
import ShareButtons from '@/components/ShareButtons'
import type { Media } from '@/payload-types'

export default async function ArticleDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const payload = await getPayload({ config })

  // 1. Ambil artikel utama berdasarkan slug
  const { docs } = await payload.find({
    collection: 'articles',
    where: { slug: { equals: slug } },
    limit: 1,
  })

  const article = docs[0]
  if (!article) return notFound()

  // 2. Ambil artikel lain untuk Berita Terkait, Terpopuler, & Terbaru
  const { docs: allArticles } = await payload.find({
    collection: 'articles',
    where: { id: { not_equals: article.id } },
    sort: '-createdAt',
    limit: 10,
  })

  // 3. Ambil Breaking News untuk ticker atas
  const { docs: breakingNews } = await payload.find({
    collection: 'articles',
    where: { isBreaking: { equals: true } },
    sort: '-createdAt',
    limit: 5,
  })

  // 4. Ambil iklan aktif dari CMS
  const { docs: activeAds } = await payload.find({
    collection: 'ads',
    where: { isActive: { equals: true } },
    sort: '-createdAt',
    limit: 10,
  })

  const topAd = activeAds.find((ad) => ad.placement === 'leaderboard')
  const sidebarAd = activeAds.find((ad) => ad.placement === 'sidebar-box')
  const compactAd = activeAds.find((ad) => ad.placement === 'compact-bottom')

  const getImageUrl = (cover: number | Media | null | undefined) => {
    if (cover && typeof cover === 'object' && cover.url) return cover.url
    return 'https://placehold.co/800x500/e4e4e7/52525b?text=Kilas+Times'
  }

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })

  const formatFullDateTime = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }) + ' WIB'

  const sameCategory = allArticles.filter((item) => item.category === article.category)
  const relatedArticles = (sameCategory.length >= 3 ? sameCategory : allArticles).slice(0, 3)

  const popularArticles = allArticles.slice(0, 5)
  const latestSidebar = allArticles.slice(0, 4)
  const bacaJugaArticle = allArticles[0]
  const tickerList = breakingNews.length > 0 ? breakingNews : allArticles.slice(0, 3)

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
      <Navbar activeCategory={article.category} />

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

      {/* Main Wrapper */}
      <main className="max-w-6xl mx-auto px-4 py-6 sm:py-8">
        {/* Top Leaderboard Ad */}
        <div className="mb-6 sm:mb-8">
          <AdSlot ad={topAd} variant="leaderboard" />
        </div>

        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs text-zinc-500 mb-5 pb-3 border-b border-zinc-200 overflow-x-auto no-scrollbar whitespace-nowrap"
        >
          <Link href="/" className="hover:text-red-600 font-medium">
            Beranda
          </Link>
          <span>/</span>
          <Link
            href={`/?category=${article.category}`}
            className="text-red-600 font-bold uppercase hover:underline"
          >
            {article.category}
          </Link>
          <span>/</span>
          <span className="text-zinc-400 truncate max-w-[220px] sm:max-w-md">{article.title}</span>
        </nav>

        {/* 2-Column Editorial Layout (8 Cols Article + 4 Cols Sidebar) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* KOLOM KIRI: KONTEN BERITA UTAMA */}
          <article className="lg:col-span-8 min-w-0">
            {/* Category Tag & Breaking Badge */}
            <div className="flex items-center gap-2 mb-3">
              <Link
                href={`/?category=${article.category}`}
                className="bg-red-600 text-white text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 hover:bg-red-700 transition"
              >
                {article.category}
              </Link>
              {article.isBreaking && (
                <span className="bg-zinc-900 text-amber-400 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5">
                  Breaking News
                </span>
              )}
            </div>

            {/* Judul Utama */}
            <h1 className="font-serif text-2xl sm:text-4xl font-black leading-tight text-zinc-950 mb-3.5">
              {article.title}
            </h1>

            {/* Lead / Excerpt */}
            <p className="text-zinc-600 text-sm sm:text-base leading-relaxed mb-5">
              {article.excerpt}
            </p>

            {/* Author Meta & Share Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 mb-6 border-y border-zinc-200">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-zinc-900 text-amber-400 font-serif font-black text-sm flex items-center justify-center shrink-0">
                  KT
                </div>
                <div className="text-xs">
                  <p className="font-bold text-zinc-900">Redaksi Kilas Times</p>
                  <p className="text-zinc-500 text-[11px]">
                    {formatFullDateTime(article.createdAt)}
                  </p>
                </div>
              </div>

              <ShareButtons title={article.title} />
            </div>

            {/* Featured Cover Image */}
            <figure className="mb-7 bg-zinc-100 border border-zinc-200">
              <div className="aspect-[16/10] overflow-hidden">
                <img
                  src={getImageUrl(article.coverImage)}
                  alt={article.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <figcaption className="px-3.5 py-2 text-[11px] text-zinc-500 bg-zinc-50 border-t border-zinc-200">
                Ilustrasi / Dokumentasi: {article.title} (Foto: Dok. Kilas Times News)
              </figcaption>
            </figure>

            {/* Isi Artikel (RichText) */}
            <div className="text-zinc-800 text-[15px] sm:text-[17px] leading-[1.85] space-y-5 [&>p]:mb-5 [&>h2]:font-serif [&>h2]:text-xl [&>h2]:font-bold [&>h2]:text-zinc-950 [&>h2]:mt-7 [&>h2]:mb-3 [&>ul]:list-disc [&>ul]:pl-5 [&>ol]:list-decimal [&>ol]:pl-5">
              <RichText data={article.content} />
            </div>

            {/* Kotak Sisipan "Baca Juga" */}
            {bacaJugaArticle && (
              <div className="my-7 p-4 bg-zinc-50 border-l-4 border-red-600">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-red-600 block mb-1">
                  Baca Juga:
                </span>
                <Link
                  href={`/artikel/${bacaJugaArticle.slug}`}
                  className="font-serif text-base font-bold text-zinc-950 hover:text-red-600 transition"
                >
                  {bacaJugaArticle.title}
                </Link>
              </div>
            )}

            {/* In-Article Ad Banner */}
            <div className="my-8">
              <AdSlot ad={compactAd} variant="compact" />
            </div>

            {/* Tags & Kredit Redaksi */}
            <div className="pt-5 pb-6 border-t border-zinc-200 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-zinc-700 mr-1">Topik:</span>
                <Link
                  href={`/?category=${article.category}`}
                  className="px-3 py-1 bg-zinc-100 hover:bg-red-600 hover:text-white text-xs font-semibold text-zinc-700 transition"
                >
                  #{article.category}
                </Link>
                <span className="px-3 py-1 bg-zinc-100 text-xs font-semibold text-zinc-600">
                  #BeritaTerkini
                </span>
                <span className="px-3 py-1 bg-zinc-100 text-xs font-semibold text-zinc-600">
                  #KilasTimes
                </span>
              </div>

              <span className="text-[11px] text-zinc-400">Editor: Tim Desk {article.category}</span>
            </div>

            {/* Bagian Berita Terkait (3 Kolom Bergambar) */}
            {relatedArticles.length > 0 && (
              <section className="pt-8 border-t-2 border-zinc-900">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="font-serif text-lg sm:text-xl font-bold text-zinc-950">
                    Berita Terkait
                  </h2>
                  <Link
                    href={`/?category=${article.category}`}
                    className="text-xs font-semibold text-red-600 hover:underline"
                  >
                    Lihat semua {article.category}
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  {relatedArticles.map((item) => (
                    <Link
                      key={item.id}
                      href={`/artikel/${item.slug}`}
                      className="group block min-w-0"
                    >
                      <div className="aspect-[16/10] overflow-hidden bg-zinc-100 mb-2.5">
                        <img
                          src={getImageUrl(item.coverImage)}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        />
                      </div>
                      <span className="text-[10px] font-bold text-red-600 uppercase">
                        {item.category}
                      </span>
                      <h3 className="font-serif text-sm font-bold leading-snug text-zinc-950 mt-0.5 line-clamp-2 group-hover:text-red-600 transition">
                        {item.title}
                      </h3>
                      <span className="text-[10px] text-zinc-400 mt-1 block">
                        {formatDate(item.createdAt)}
                      </span>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </article>

          {/* KOLOM KANAN: STICKY SIDEBAR */}
          <aside className="lg:col-span-4 space-y-8 lg:border-l lg:border-zinc-200 lg:pl-7 lg:sticky lg:top-20">
            {/* Widget 1: Sidebar Box Ad (300x250) */}
            <AdSlot ad={sidebarAd} variant="box" />

            {/* Widget 2: Berita Terpopuler (Numbered List) */}
            <div className="pt-2">
              <div className="flex items-center gap-2 pb-2.5 mb-4 border-b-2 border-zinc-900">
                <span className="w-2 h-2 bg-red-600 inline-block" />
                <h2 className="font-serif text-base font-bold uppercase tracking-wide text-zinc-950">
                  Terpopuler
                </h2>
              </div>

              <div className="divide-y divide-zinc-100">
                {popularArticles.map((item, idx) => (
                  <Link
                    key={`pop-${item.id}`}
                    href={`/artikel/${item.slug}`}
                    className="group flex items-start gap-3.5 py-3.5 first:pt-0 last:pb-0"
                  >
                    <span className="font-serif text-2xl font-black text-zinc-300 group-hover:text-red-600 transition leading-none mt-0.5">
                      0{idx + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <span className="text-[10px] font-bold text-red-600 uppercase block">
                        {item.category}
                      </span>
                      <h3 className="font-serif text-sm font-bold leading-snug text-zinc-900 mt-0.5 line-clamp-2 group-hover:text-red-600 transition">
                        {item.title}
                      </h3>
                      <span className="text-[10px] text-zinc-400 mt-1 block">
                        {formatDate(item.createdAt)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Widget 3: Berita Terbaru (Thumbnail List) */}
            <div className="pt-2">
              <div className="flex items-center gap-2 pb-2.5 mb-4 border-b-2 border-zinc-900">
                <span className="w-2 h-2 bg-amber-400 inline-block" />
                <h2 className="font-serif text-base font-bold uppercase tracking-wide text-zinc-950">
                  Berita Terbaru
                </h2>
              </div>

              <div className="space-y-4">
                {latestSidebar.map((item) => (
                  <Link
                    key={`side-latest-${item.id}`}
                    href={`/artikel/${item.slug}`}
                    className="group grid grid-cols-12 gap-3 items-start"
                  >
                    <div className="col-span-4 aspect-[4/3] overflow-hidden bg-zinc-100">
                      <img
                        src={getImageUrl(item.coverImage)}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                    </div>
                    <div className="col-span-8 min-w-0">
                      <span className="text-[10px] font-semibold text-zinc-500 uppercase block">
                        {item.category}
                      </span>
                      <h3 className="font-serif text-[13px] font-bold leading-snug text-zinc-900 mt-0.5 line-clamp-2 group-hover:text-red-600 transition">
                        {item.title}
                      </h3>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* Dark Editorial Footer */}
      <footer className="bg-[#1c1c1e] text-zinc-400 mt-14">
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
