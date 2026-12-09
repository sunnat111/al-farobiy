import React from 'react'
import { Quote } from 'lucide-react'
import { MediaImg } from './ui'

/** Wide quote banner: text on the left over a dark background, speaker photo (if uploaded) on the right. */
export function QuoteBanner({ q, flip = false }) {
  const paragraphs = (q.text || '').split('\n').filter(Boolean)
  return (
    <figure className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-950 via-brand-900 to-brand-800 text-white">
      <div className="girih-bg absolute inset-0 opacity-15" aria-hidden />
      <div className={`relative grid items-stretch ${q.photo ? 'md:grid-cols-[1fr_300px]' : ''}`}>
        <div className={`p-7 sm:p-10 ${flip && q.photo ? 'md:order-2' : ''}`}>
          <Quote className="h-9 w-9 text-gold-400" />
          <blockquote className="mt-4 space-y-3 font-display text-[1.12rem] italic leading-relaxed text-brand-50 sm:text-[1.3rem]">
            {paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </blockquote>
          <figcaption className="mt-6 border-l-4 border-gold-500 pl-4">
            <div className="font-display text-lg font-bold text-gold-300">{q.author}</div>
            {q.role && <div className="text-sm text-brand-200">{q.role}</div>}
          </figcaption>
        </div>
        {q.photo && (
          <div className={`relative min-h-[260px] ${flip ? 'md:order-1' : ''}`}>
            <MediaImg media={q.photo} className="absolute inset-0 h-full w-full object-top" sizes="300px" alt={q.author} />
          </div>
        )}
      </div>
    </figure>
  )
}
