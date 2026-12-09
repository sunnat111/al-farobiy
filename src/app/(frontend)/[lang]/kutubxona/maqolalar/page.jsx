import React from 'react'
import { getDict, tx } from '@/i18n/dict'
import { href } from '@/lib/links'
import { PageHero } from '@/components/ui'
import { PublicationList } from '@/components/PublicationList'

export async function generateMetadata({ params }) {
  const { lang } = await params
  return { title: getDict(lang).labels.articles }
}

export default async function ArticlesPage({ params, searchParams }) {
  const { lang } = await params
  const sp = await searchParams
  const t = getDict(lang)
  return (
    <>
      <PageHero
        eyebrow={`${t.nav.library} · III`}
        title={tx(lang, 'Ilmiy maqolalar va tadqiqotlar repozitoriysi', 'Research Papers & Articles', 'Научные статьи и исследования')}
        intro={
          tx(lang, 'Hamkor tadqiqotchilar, mentorlar va mualliflarimizning maqolalari hamda xalqaro jurnallardan saralab olingan tahliliy maqolalar. Muallif, yil va mavzu boʻyicha saralang.', 'Papers by partner researchers, mentors and our authors, plus selected analytical articles from international journals. Filter by author, year and topic.', 'Статьи партнёров-исследователей, менторов и наших авторов, а также избранные аналитические статьи из международных журналов. Фильтр по автору, году и теме.')
        }
        crumbs={[{ label: t.nav.library, href: href.library(lang) }, { label: t.labels.articles }]}
      />
      <PublicationList locale={lang} kinds={['article', 'curated']} sp={sp} basePath={href.articles(lang)} showKindFilter />
    </>
  )
}
