import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'
import { ArrowLeft, ArrowRight, MapPin } from 'lucide-react'
import { getDict, tx } from '@/i18n/dict'
import { getBySlug, list } from '@/lib/api'
import { href } from '@/lib/links'
import { RichText } from '@/components/RichText'
import { Breadcrumbs, MediaImg } from '@/components/ui'

export async function generateMetadata({ params }) {
  const { lang, slug } = await params
  const s = await getBySlug('tour', slug, lang)
  return s ? { title: s.title, description: s.summary ?? undefined } : {}
}

export default async function TourStopPage({ params }) {
  const { lang, slug } = await params
  const t = getDict(lang)
  const s = await getBySlug('tour', slug, lang)
  if (!s) notFound()
  const { docs } = await list('tour', { locale: lang, sort: 'order', limit: 200 })
  const i = docs.findIndex((d) => d.id === s.id)
  const prev = i > 0 ? docs[i - 1] : null
  const next = i >= 0 && i < docs.length - 1 ? docs[i + 1] : null
  const yt = s.videoUrl?.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/)?.[1]

  return (
    <article>
      <section className="relative overflow-hidden bg-brand-950 text-white">
        <MediaImg media={s.cover} className="absolute inset-0 h-full w-full opacity-60" sizes="100vw" priority alt={s.title} />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-950 via-brand-950/60 to-transparent" aria-hidden />
        <div className="container-x relative pb-12 pt-24 sm:pt-40">
          <Breadcrumbs items={[{ label: t.labels.tour, href: href.tour(lang) }, { label: s.title }]} />
          <div className="eyebrow flex items-center gap-2 text-gold-300">
            <MapPin className="h-4 w-4" /> {s.place} {s.era ? `· ${s.era}` : ''}
          </div>
          <h1 className="mt-3 max-w-3xl font-display text-[2.2rem] font-bold leading-tight sm:text-5xl">{s.title}</h1>
          {s.summary && <p className="mt-4 max-w-2xl font-display text-lg leading-relaxed text-brand-100">{s.summary}</p>}
        </div>
      </section>

      <div className="container-x max-w-[820px] py-12">
        {yt && (
          <div className="mb-8 aspect-video overflow-hidden rounded-2xl">
            <iframe className="h-full w-full" src={`https://www.youtube-nocookie.com/embed/${yt}`} title={s.title} allowFullScreen loading="lazy" />
          </div>
        )}
        <RichText data={s.content} />
        {s.mapUrl && (
          <a href={s.mapUrl} target="_blank" rel="noreferrer" className="btn-ghost mt-8">
            <MapPin className="h-4 w-4" /> {tx(lang, 'Xaritada koʻrish', 'View on the map', 'Посмотреть на карте')}
          </a>
        )}
        <nav className="mt-12 grid gap-4 border-t border-line pt-6 sm:grid-cols-2">
          {prev ? (
            <Link href={href.tourStop(lang, prev)} className="card group p-4 hover:border-brand-300">
              <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-muted">
                <ArrowLeft className="h-3.5 w-3.5" /> {t.common.prev}
              </span>
              <span className="mt-1 block font-display font-bold text-brand-900 group-hover:underline">{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link href={href.tourStop(lang, next)} className="card group p-4 text-right hover:border-brand-300">
              <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-muted">
                {t.common.next} <ArrowRight className="h-3.5 w-3.5" />
              </span>
              <span className="mt-1 block font-display font-bold text-brand-900 group-hover:underline">{next.title}</span>
            </Link>
          )}
        </nav>
      </div>
    </article>
  )
}
