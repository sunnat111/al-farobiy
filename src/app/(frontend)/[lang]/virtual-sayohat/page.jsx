import React from 'react'
import { getDict, tx } from '@/i18n/dict'
import { list } from '@/lib/api'
import { href } from '@/lib/links'
import { TourCard } from '@/components/cards'
import { Empty, PageHero } from '@/components/ui'

export async function generateMetadata({ params }) {
  const { lang } = await params
  return { title: getDict(lang).nav.tour }
}

/** "Virtual Tour into Uzbekistan National History and Life": a gallery of places (admin: "Virtual sayohat"). */
export default async function TourPage({ params }) {
  const { lang } = await params
  const t = getDict(lang)
  const { docs } = await list('tour', { locale: lang, sort: 'order', limit: 200 })
  return (
    <>
      <PageHero
        eyebrow={t.labels.tour}
        title={t.nav.tour}
        intro={tx(
          lang,
          'Qadimiy shaharlar, meʼmoriy yodgorliklar, hunarmandchilik va oilaviy anʼanalar — Oʻzbekiston tarixi va xalqimiz hayoti boʻylab sayohat qiling.',
          'Ancient cities, architectural monuments, crafts and family traditions — travel through the history of Uzbekistan and the life of its people.',
          'Древние города, архитектурные памятники, ремёсла и семейные традиции — путешествие по истории Узбекистана и жизни его народа.',
        )}
        crumbs={[{ label: t.siteName, href: href.home(lang) }, { label: t.labels.tour }]}
      />
      <section className="container-x py-12">
        {docs.length ? (
          <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {docs.map((s, i) => (
              <li key={s.id} className="relative">
                <span className="pointer-events-none absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-gold-500 font-display font-bold text-brand-950 shadow">{i + 1}</span>
                <TourCard s={s} locale={lang} />
              </li>
            ))}
          </ol>
        ) : (
          <Empty>{t.common.empty}</Empty>
        )}
      </section>
    </>
  )
}
