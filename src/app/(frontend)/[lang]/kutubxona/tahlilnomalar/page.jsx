import Link from 'next/link'
import React from 'react'
import { getDict, tx } from '@/i18n/dict'
import { href } from '@/lib/links'
import { PageHero } from '@/components/ui'
import { PublicationList } from '@/components/PublicationList'

export async function generateMetadata({ params }) {
  const { lang } = await params
  return { title: getDict(lang).labels.briefs }
}

export default async function BriefsPage({ params, searchParams }) {
  const { lang } = await params
  const sp = await searchParams
  const t = getDict(lang)
  return (
    <>
      <PageHero
        eyebrow={`${t.nav.library} · IV`}
        title={tx(lang, 'Siyosiy tahlilnomalar', 'Policy Briefs', 'Аналитические записки')}
        intro={
          tx(lang, 'Yoshlar va jamoa aʼzolari tomonidan yozilgan 2–3 sahifalik amaliy takliflar arxivi: muammo, tahlil va aniq tavsiyalar.', 'An archive of 2–3 page practical proposals by young people and team members: problem, analysis and concrete recommendations.', 'Архив практических предложений на 2–3 страницы от молодёжи и членов команды: проблема, анализ и конкретные рекомендации.')
        }
        crumbs={[{ label: t.nav.library, href: href.library(lang) }, { label: t.labels.briefs }]}
      >
        <Link href={`${href.about(lang)}#aloqa`} className="btn-gold mt-6">
          {tx(lang, 'Oʻz tahlilnomangizni yuboring', 'Submit your own brief', 'Отправьте свою записку')}
        </Link>
      </PageHero>
      <PublicationList locale={lang} kinds={['brief']} sp={sp} basePath={href.briefs(lang)} />
    </>
  )
}
