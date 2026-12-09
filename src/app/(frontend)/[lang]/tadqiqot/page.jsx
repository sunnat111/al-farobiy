import React from 'react'
import { getDict, tx } from '@/i18n/dict'
import { list } from '@/lib/api'
import { href } from '@/lib/links'
import { PaperCard, FeatureCard } from '@/components/cards'
import { PageHero, Empty } from '@/components/ui'
import { researchAreas } from '@/lib/research'

export async function generateMetadata({ params }) {
  const { lang } = await params
  return { title: getDict(lang).nav.research }
}

export default async function ResearchPage({ params }) {
  const { lang } = await params
  const t = getDict(lang)
  const { docs } = await list('publications', { locale: lang, sort: '-publishedDate', limit: 100, kind: 'research' })
  const areas = researchAreas(t)
  const streams = [
    ...areas,
    { id: 'boshqa', key: 'other', title: tx(lang, 'Boshqa tadqiqotlar', 'Other research', 'Другие исследования'), desc: '', tone: 'from-brand-700 to-brand-900' },
  ]
  return (
    <>
      <PageHero
        eyebrow={t.nav.research}
        title={tx(lang, 'Tadqiqot va nazariya', 'Research & Theory', 'Исследования и теория')}
        intro={tx(
          lang,
          'Toʻrt yoʻnalish: milliy davlatchiligimiz, milliy maʼnaviyatimiz, milliy madaniyatimiz hamda milliy iqtisodiy yuksalish va taraqqiyot modellari.',
          'Four areas: our national statehood, our national spirituality, our national culture, and national models of economic growth and development.',
          'Четыре направления: наша национальная государственность, национальная духовность, национальная культура, а также национальные модели экономического роста и развития.',
        )}
        crumbs={[{ label: t.siteName, href: href.home(lang) }, { label: t.nav.research }]}
      >
        <div className="mt-6 flex flex-wrap gap-2">
          {areas.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="btn-ghost-light">
              {s.title}
            </a>
          ))}
        </div>
      </PageHero>
      {streams.map((s) => {
        const list = docs.filter((d) => (d.series ?? 'other') === s.key)
        if (!list.length && s.key === 'other') return null
        if (!list.length)
          return (
            <section key={s.id} id={s.id} className="container-x scroll-mt-28 pt-12">
              <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${s.tone} p-7 text-white`}>
                <h2 className="font-display text-3xl font-bold">{s.title}</h2>
                {s.desc && <p className="mt-2 text-white/85">{s.desc}</p>}
              </div>
              <div className="mt-6">
                <Empty>{t.common.empty}</Empty>
              </div>
            </section>
          )
        const [first, ...rest] = list
        return (
          <section key={s.id} id={s.id} className="container-x scroll-mt-28 py-12">
            <div className={`relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-br ${s.tone} p-7 text-white`}>
              <div className="girih-bg absolute inset-0 opacity-20" aria-hidden />
              <div className="relative max-w-3xl">
                <h2 className="font-display text-3xl font-bold">{s.title}</h2>
                {s.desc && <p className="mt-2 text-white/85">{s.desc}</p>}
                <p className="mt-3 text-sm font-semibold text-gold-300">
                  {list.length} {tx(lang, 'ta tadqiqot', 'papers', 'исследований')}
                </p>
              </div>
            </div>
            {!list.length ? (
              <Empty>{t.common.noResults}</Empty>
            ) : (
              <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
                <FeatureCard p={first} locale={lang} />
                <div className="grid content-start gap-5">
                  {rest.map((p) => (
                    <PaperCard key={p.id} p={p} locale={lang} />
                  ))}
                </div>
              </div>
            )}
          </section>
        )
      })}
    </>
  )
}
