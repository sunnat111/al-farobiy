'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BASE_PATH } from '@/lib/site'
import React, { useEffect, useRef, useState } from 'react'
import { ChevronDown, Menu, PenLine, Search, X, ArrowRight } from 'lucide-react'
import { Wordmark } from './Logo'

export function HeaderClient({
  locale,
  nav,
  announcement,
  labels,
  ctaHref,
  searchHref,
}) {
  const [open, setOpen] = useState(null)
  const [drawer, setDrawer] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [annHidden, setAnnHidden] = useState(false)
  const [mobileGroup, setMobileGroup] = useState(null)
  const ref = useRef(null)
  const pathname = usePathname()
  const closeTimer = useRef(null)

  useEffect(() => {
    setOpen(null)
    setDrawer(false)
    setSearchOpen(false)
  }, [pathname])

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && (setOpen(null), setDrawer(false), setSearchOpen(false))
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(null)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onClick)
    }
  }, [])

  useEffect(() => {
    document.body.style.overflow = drawer ? 'hidden' : ''
  }, [drawer])

  const switchHref = (to) => (pathname ? pathname.replace(/^\/(uz|en|ru)(?=\/|$)/, `/${to}`) : `/${to}`)
  const active = (g) => pathname?.startsWith(g.href)

  const enter = (k) => {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    setOpen(k)
  }
  const leave = () => {
    closeTimer.current = setTimeout(() => setOpen(null), 160)
  }

  const onSearch = (e) => {
    e.preventDefault()
    const q = new FormData(e.currentTarget).get('q')
    // full page load: also works on the static snapshot, which has no server to answer client navigation
    window.location.href = `${BASE_PATH}${searchHref}?q=${encodeURIComponent(String(q ?? ''))}`
  }

  return (
    <div ref={ref} className="sticky top-0 z-50">
      {announcement && !annHidden && announcement.text && (
        <div className="bg-brand-950 text-[13px] text-brand-100">
          <div className="container-x flex items-center justify-between gap-3 py-2">
            <span className="hidden w-5 sm:block" />
            {announcement.link ? (
              <Link href={announcement.link} className="mx-auto text-center font-semibold hover:text-white">
                <span className="mr-2 inline-block h-2 w-2 rounded-full bg-gold-400 align-middle" />
                {announcement.text} <span className="text-gold-300">→</span>
              </Link>
            ) : (
              <span className="mx-auto text-center">{announcement.text}</span>
            )}
            <button onClick={() => setAnnHidden(true)} aria-label="Yopish" className="rounded p-0.5 text-brand-300 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <header className="border-b border-line bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/85">
        {/* row 1: logo, search, language, call to action */}
        <div className="container-x flex h-[76px] items-center gap-2 sm:gap-4">
          <Link href={`/${locale}`} className="shrink-0" aria-label="AL-FOROB AVLODIDAN">
            <Wordmark />
          </Link>
          <div className="ml-auto flex items-center gap-1 sm:gap-1.5">
            <button onClick={() => setSearchOpen((v) => !v)} className="grid h-9 w-9 place-items-center rounded-full text-brand-800 hover:bg-brand-50 sm:h-10 sm:w-10" aria-label={labels.search}>
              <Search className="h-5 w-5" />
            </button>
            <div className="flex items-center rounded-full border border-line bg-white p-0.5" aria-label="Language">
              {['uz', 'en', 'ru'].map((l) => (
                <Link
                  key={l}
                  href={switchHref(l)}
                  aria-current={l === locale ? 'true' : undefined}
                  className={`rounded-full px-2 py-1.5 text-[11px] sm:px-2.5 font-extrabold tracking-wider transition ${l === locale ? 'bg-brand-700 text-white' : 'text-brand-800 hover:bg-brand-50'}`}
                >
                  {l.toUpperCase()}
                </Link>
              ))}
            </div>
            <Link href={ctaHref} className="btn-gold ml-1 hidden sm:inline-flex">
              <PenLine className="h-4 w-4" /> {labels.cta}
            </Link>
            <button onClick={() => setDrawer(true)} className="grid h-9 w-9 place-items-center rounded-full text-brand-800 hover:bg-brand-50 sm:h-10 sm:w-10 lg:hidden" aria-label="Menu">
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* row 2: the main menu */}
        <nav className="hidden border-t border-line/70 lg:block" aria-label="Asosiy menyu">
          <div className="container-x flex items-center justify-between gap-1">
            {nav.map((g) =>
              g.items ? (
                <div key={g.key} className="relative" onMouseEnter={() => enter(g.key)} onMouseLeave={leave}>
                  <button
                    onClick={() => setOpen(open === g.key ? null : g.key)}
                    aria-expanded={open === g.key}
                    className={`inline-flex items-center gap-1 whitespace-nowrap border-b-2 px-2 py-3 text-[14px] font-semibold transition xl:px-3 ${
                      active(g) || open === g.key ? 'border-gold-500 text-brand-800' : 'border-transparent text-ink/80 hover:text-brand-800'
                    }`}
                  >
                    {g.label}
                    <ChevronDown className={`h-4 w-4 transition ${open === g.key ? 'rotate-180' : ''}`} />
                  </button>
                  {open === g.key && (
                    <div className={`absolute top-full z-50 w-[min(560px,90vw)] pt-1 ${g.key === 'about' ? 'right-0' : g.key === 'courses' ? 'left-0' : 'left-1/2 -translate-x-1/2'}`}>
                      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_24px_60px_-20px_rgba(5,38,24,0.35)]">
                        <div className="flex items-center justify-between border-b border-line bg-sand/60 px-5 py-3">
                          <span className="font-display text-[15px] font-bold text-brand-900">{g.title}</span>
                          <Link href={g.href} className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:underline">
                            {labels.viewAll} <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                        <ul className="grid gap-0.5 p-2">
                          {g.items.map((it) => (
                            <li key={it.href + it.label}>
                              <Link href={it.href} className="group flex gap-3 rounded-xl px-3 py-2.5 hover:bg-brand-50">
                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-gold-500" />
                                <span>
                                  <span className="flex items-center gap-2 text-[14.5px] font-bold text-brand-900 group-hover:text-brand-700">
                                    {it.label}
                                    {it.badge && <span className="rounded bg-brand-50 px-1.5 py-0.5 text-[10px] font-bold text-brand-600 group-hover:bg-white">{it.badge}</span>}
                                  </span>
                                  {it.desc && <span className="mt-0.5 block text-[13px] leading-snug text-muted">{it.desc}</span>}
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  key={g.key}
                  href={g.href}
                  className={`whitespace-nowrap border-b-2 px-2 py-3 text-[14px] font-semibold transition xl:px-3 ${
                    active(g) ? 'border-gold-500 text-brand-800' : 'border-transparent text-ink/80 hover:text-brand-800'
                  }`}
                >
                  {g.label}
                </Link>
              ),
            )}
          </div>
        </nav>

        {searchOpen && (
          <div className="border-t border-line bg-white">
            <form onSubmit={onSearch} className="container-x flex items-center gap-3 py-3">
              <Search className="h-5 w-5 text-muted" />
              <input name="q" autoFocus placeholder={labels.searchPlaceholder} className="flex-1 bg-transparent py-2 text-[16px] outline-none" />
              <button className="btn-lapis">{labels.search}</button>
            </form>
          </div>
        )}
      </header>

      {drawer && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div className="absolute inset-0 bg-brand-950/50" onClick={() => setDrawer(false)} />
          <aside className="absolute right-0 top-0 flex h-full w-[min(380px,90vw)] flex-col bg-paper shadow-2xl">
            <div className="flex h-[72px] items-center justify-between border-b border-line px-4">
              <Wordmark compact />
              <button onClick={() => setDrawer(false)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-brand-50" aria-label="Yopish">
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-2 py-3">
              {nav.map((g) => (
                <div key={g.key} className="border-b border-line/70">
                  {!g.items ? (
                    <Link href={g.href} className="block px-3 py-3.5 font-display text-[17px] font-bold text-brand-900">
                      {g.title}
                    </Link>
                  ) : (
                  <button onClick={() => setMobileGroup(mobileGroup === g.key ? null : g.key)} className="flex w-full items-center justify-between px-3 py-3.5 text-left font-display text-[17px] font-bold text-brand-900">
                    {g.title}
                    <ChevronDown className={`h-5 w-5 transition ${mobileGroup === g.key ? 'rotate-180' : ''}`} />
                  </button>
                  )}
                  {g.items && mobileGroup === g.key && (
                    <ul className="pb-3">
                      {g.items.map((it) => (
                        <li key={it.href + it.label}>
                          <Link href={it.href} className="block rounded-lg px-4 py-2 hover:bg-brand-50">
                            <span className="block text-[15px] font-semibold text-brand-800">{it.label}</span>
                            {it.desc && <span className="block text-[13px] text-muted">{it.desc}</span>}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
            <div className="border-t border-line p-4">
              <Link href={ctaHref} className="btn-gold w-full">
                <PenLine className="h-4 w-4" /> {labels.cta}
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}
