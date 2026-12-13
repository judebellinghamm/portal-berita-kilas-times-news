'use client'

import { useState } from 'react'
import Link from 'next/link'

const CATEGORIES = ['Semua', 'Teknologi', 'Bisnis', 'Olahraga', 'Hiburan'] as const

export default function Navbar({ activeCategory }: { activeCategory?: string }) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <header className="bg-white border-b border-zinc-200 sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-4 h-14 sm:h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <span className="w-2 h-6 sm:w-2.5 sm:h-7 bg-amber-400 inline-block" />
          <span className="font-serif text-xl sm:text-[26px] font-black tracking-tight text-zinc-950">
            Kilas Times News
          </span>
        </Link>

        {/* Desktop Menu */}
        <nav className="hidden md:flex items-center gap-6 text-[13px] font-semibold text-zinc-700">
          {CATEGORIES.map((cat) => {
            const isSelected = (cat === 'Semua' && !activeCategory) || activeCategory === cat
            return (
              <Link
                key={cat}
                href={cat === 'Semua' ? '/' : `/?category=${cat}`}
                className={`py-1 transition border-b-2 ${
                  isSelected
                    ? 'border-red-600 text-zinc-950 font-bold'
                    : 'border-transparent hover:text-red-600'
                }`}
              >
                {cat}
              </Link>
            )
          })}
        </nav>

        {/* Hamburger Button (Mobile Only) */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle Menu"
          className="md:hidden p-2 -mr-2 text-zinc-800 hover:text-red-600 focus:outline-none"
        >
          {isOpen ? (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile Dropdown Menu */}
      {isOpen && (
        <nav className="md:hidden bg-white border-t border-zinc-200 px-4 py-3 flex flex-col gap-1 shadow-lg">
          {CATEGORIES.map((cat) => {
            const isSelected = (cat === 'Semua' && !activeCategory) || activeCategory === cat
            return (
              <Link
                key={cat}
                href={cat === 'Semua' ? '/' : `/?category=${cat}`}
                onClick={() => setIsOpen(false)}
                className={`px-3 py-2 text-sm font-semibold border-l-2 transition ${
                  isSelected
                    ? 'border-red-600 bg-zinc-50 text-zinc-950 font-bold'
                    : 'border-transparent text-zinc-600 hover:bg-zinc-50 hover:text-red-600'
                }`}
              >
                {cat}
              </Link>
            )
          })}
        </nav>
      )}
    </header>
  )
}
