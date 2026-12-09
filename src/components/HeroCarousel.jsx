'use client'

/**
 * Auto-sliding picture banner at the top of the home page (like manaviyat.uz).
 * Slides come from the admin panel: "Bosh sahifa → Bosh sahifa slaydlari".
 * Changes every 5 seconds with a fade; pauses while the mouse is over it; arrows, dots and swipe work too.
 */
import Link from 'next/link'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

const INTERVAL = 5000

export function HeroCarousel({ slides, labels }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const touchX = useRef(null)
  const count = slides.length

  const go = useCallback((i) => setIndex((i + count) % count), [count])

  useEffect(() => {
    if (count < 2 || paused) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const id = setTimeout(() => go(index + 1), INTERVAL)
    return () => clearTimeout(id)
  }, [index, paused, count, go])

  if (!count) return null

  return (
    <section
      className="relative w-full overflow-hidden bg-[#FFFBFA]"
      aria-roledescription="carousel"
      aria-label={labels.title}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return
        const dx = e.changedTouches[0].clientX - touchX.current
        if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1))
        touchX.current = null
      }}
    >
      <div className="relative mx-auto aspect-[2/1] max-h-[600px] w-full sm:aspect-[8/3]">
        {slides.map((s, i) => {
          const img = s.image
          const src = img?.sizes?.hero?.url || img?.url
          const picture = src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={src}
              srcSet={[img.sizes?.card && `${img.sizes.card.url} ${img.sizes.card.width}w`, img.sizes?.hero && `${img.sizes.hero.url} ${img.sizes.hero.width}w`, `${img.url} ${img.width}w`].filter(Boolean).join(', ')}
              sizes="100vw"
              alt={s.title || img.alt || ''}
              loading={i < 2 ? 'eager' : 'lazy'}
              className={`h-full w-full ${s.fit === 'contain' ? 'object-contain' : 'object-cover'}`}
            />
          ) : (
            <div className="h-full w-full bg-brand-900" />
          )
          return (
            <div
              key={s.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${labels.slide} ${i + 1} / ${count}`}
              aria-hidden={i !== index}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${i === index ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
            >
              {s.link ? (
                <Link href={s.link} tabIndex={i === index ? 0 : -1} className="block h-full w-full">
                  {picture}
                </Link>
              ) : (
                picture
              )}
              {s.title && (
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-6 pb-10 pt-16 sm:px-12">
                  <p className="container-x font-display text-2xl font-bold text-white drop-shadow sm:text-4xl">{s.title}</p>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {count > 1 && (
        <>
          <button onClick={() => go(index - 1)} aria-label={labels.prev} className="absolute left-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-brand-900 shadow hover:bg-white sm:left-6 sm:grid">
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button onClick={() => go(index + 1)} aria-label={labels.next} className="absolute right-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-brand-900 shadow hover:bg-white sm:right-6 sm:grid">
            <ChevronRight className="h-6 w-6" />
          </button>
          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2">
            {slides.map((s, i) => (
              <button
                key={s.id}
                onClick={() => go(i)}
                aria-label={`${labels.slide} ${i + 1}`}
                aria-current={i === index ? 'true' : undefined}
                className={`h-2.5 rounded-full shadow transition-all ${i === index ? 'w-7 bg-gold-500' : 'w-2.5 bg-white/80 hover:bg-white'}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  )
}
