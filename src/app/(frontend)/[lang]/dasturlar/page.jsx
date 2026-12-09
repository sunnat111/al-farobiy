import React from 'react'
import { CheckCircle2 } from 'lucide-react'
import { getDict, tx } from '@/i18n/dict'
import { list } from '@/lib/api'
import { href } from '@/lib/links'
import { CourseCard } from '@/components/cards'
import { PageHero } from '@/components/ui'

export async function generateMetadata({ params }) {
  const { lang } = await params
  return { title: getDict(lang).nav.courses }
}

export default async function CoursesPage({ params }) {
  const { lang } = await params
  const t = getDict(lang)
  const { docs } = await list('courses', { locale: lang, sort: 'order', limit: 50 })
  const steps =
    tx(
      lang,
      ['Kursni tanlang va dars rejasi bilan tanishing', 'Har kuni yoki har hafta bitta darsni oʻqing va videoni koʻring', 'Kutubxonadagi tavsiya etilgan adabiyotlarni oʻqing', 'Oʻz-oʻzini tekshirish testini topshiring'],
      ['Pick a course and read the syllabus', 'Study one lesson a day or a week', 'Read the recommended books from the library', 'Take the self-check quiz'],
      ['Выберите курс и изучите программу', 'Проходите по одному уроку в день или в неделю', 'Читайте рекомендованные книги из библиотеки', 'Пройдите тест для самопроверки'],
    )
  return (
    <>
      <PageHero
        eyebrow={t.nav.courses}
        title={t.nav.courses}
        intro={
          tx(lang, 'Siyosatshunoslik, siyosiy falsafa, mikro- va makroiqtisodiyot, qiyosiy boshqaruv hamda milliy maʼnaviyat va madaniyat boʻyicha kurslar. Har bir kursda darslar, adabiyotlar va oʻz-oʻzini tekshirish testi bor.', 'Courses in political science, political philosophy, micro- and macroeconomics, comparative government, and our national spirituality and culture — with lessons, readings and self-check quizzes.', 'Системные курсы по политологии, политической философии, микро- и макроэкономике, сравнительному госуправлению, национальной духовности и культуре — с уроками, литературой и тестами для самопроверки.')
        }
        crumbs={[{ label: t.siteName, href: href.home(lang) }, { label: t.nav.courses }]}
      />
      <section className="container-x py-12">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {docs.map((c) => (
            <CourseCard key={c.id} c={c} locale={lang} />
          ))}
        </div>
        <div className="mt-14 grid gap-4 rounded-2xl border border-line bg-white p-6 sm:p-8 md:grid-cols-4">
          {steps.map((s, i) => (
            <div key={i} className="flex gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gold-50 font-display font-bold text-gold-700">{i + 1}</span>
              <p className="text-[15px] text-ink/85">{s}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 flex items-center gap-2 text-sm text-muted">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          {tx(lang, 'Barcha kurslar bepul. Roʻyxatdan oʻtish shart emas.', 'All courses are free. No registration required.', 'Все курсы бесплатны. Регистрация не нужна.')}
        </p>
      </section>
    </>
  )
}
