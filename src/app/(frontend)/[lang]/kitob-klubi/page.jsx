import React from 'react'
import { BookOpen, MessagesSquare, Users } from 'lucide-react'
import { getDict, tx } from '@/i18n/dict'
import { getGlobal, list } from '@/lib/api'
import { href } from '@/lib/links'
import { isPast } from '@/lib/format'
import { BookCard, MeetingCard } from '@/components/cards'
import { Empty, PageHero, SectionHeader } from '@/components/ui'

export async function generateMetadata({ params }) {
  const { lang } = await params
  return { title: getDict(lang).nav.readingClub }
}

/** Reading Club: upcoming and past meetings (added in the admin panel under "Kitob klubi"). */
export default async function ReadingClubPage({ params }) {
  const { lang } = await params
  const t = getDict(lang)
  const [meetings, settings] = await Promise.all([list('reading-club', { locale: lang, sort: 'date', limit: 200 }), getGlobal('site-settings', lang)])
  const upcoming = meetings.docs.filter((m) => !isPast(m.date))
  const past = meetings.docs.filter((m) => isPast(m.date)).reverse()
  const books = [...new Map(meetings.docs.filter((m) => m.book).map((m) => [m.book.id, m.book])).values()]

  const steps = [
    [BookOpen, tx(lang, 'Kitobni tanlaymiz', 'We pick a book', 'Выбираем книгу'), tx(lang, 'Har oy kutubxonadan bitta kitob tanlanadi va oʻqish rejasi eʼlon qilinadi.', 'Each month we choose a book from the library and announce a reading plan.', 'Каждый месяц выбираем книгу из библиотеки и объявляем план чтения.')],
    [Users, tx(lang, 'Birga oʻqiymiz', 'We read together', 'Читаем вместе'), tx(lang, 'Har bir uchrashuvgacha belgilangan boblar oʻqiladi.', 'Before each meeting everyone reads the agreed chapters.', 'К каждой встрече все читают оговорённые главы.')],
    [MessagesSquare, tx(lang, 'Muhokama qilamiz', 'We discuss', 'Обсуждаем'), tx(lang, 'Onlayn yoki oflayn uchrashuvda gʻoyalarni muhokama qilamiz.', 'We discuss the ideas at an online or in-person meeting.', 'Обсуждаем идеи на онлайн- или офлайн-встрече.')],
  ]

  return (
    <>
      <PageHero
        eyebrow={t.nav.readingClub}
        title={t.labels.readingClub}
        intro={tx(
          lang,
          'Siyosat, iqtisod, falsafa va milliy meros haqidagi kitoblarni birga oʻqiymiz va muhokama qilamiz. Qatnashish bepul — Telegram kanalimizni kuzatib boring.',
          'We read and discuss books on politics, economics, philosophy and our national heritage together. Taking part is free — follow our Telegram channel.',
          'Вместе читаем и обсуждаем книги о политике, экономике, философии и национальном наследии. Участие бесплатное — следите за нашим Telegram-каналом.',
        )}
        crumbs={[{ label: t.siteName, href: href.home(lang) }, { label: t.nav.readingClub }]}
      >
        {settings.socials?.telegramChannel && (
          <a href={settings.socials.telegramChannel} target="_blank" rel="noreferrer" className="btn-gold mt-6">
            {t.home.joinTelegram}
          </a>
        )}
      </PageHero>

      <section className="container-x py-12">
        <div className="grid gap-4 md:grid-cols-3">
          {steps.map(([Icon, title, text]) => (
            <div key={title} className="card flex gap-4 p-5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-lg font-bold text-brand-900">{title}</h2>
                <p className="mt-1 text-sm text-muted">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container-x pb-4">
        <SectionHeader title={t.labels.upcomingMeetings} align="left" />
        {upcoming.length ? (
          <div className="grid gap-5 lg:grid-cols-2">
            {upcoming.map((m) => (
              <MeetingCard key={m.id} m={m} locale={lang} />
            ))}
          </div>
        ) : (
          <Empty>{tx(lang, 'Keyingi uchrashuv tez orada eʼlon qilinadi.', 'The next meeting will be announced soon.', 'Следующая встреча будет объявлена скоро.')}</Empty>
        )}
      </section>

      {past.length > 0 && (
        <section className="container-x pt-12">
          <SectionHeader title={t.labels.pastMeetings} align="left" />
          <div className="grid gap-5 lg:grid-cols-2">
            {past.map((m) => (
              <MeetingCard key={m.id} m={m} locale={lang} />
            ))}
          </div>
        </section>
      )}

      {books.length > 0 && (
        <section className="container-x pt-12">
          <SectionHeader title={tx(lang, 'Klubda oʻqilgan kitoblar', 'Books we have read', 'Книги клуба')} href={href.books(lang)} linkLabel={t.common.viewAll} align="left" />
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-4 lg:grid-cols-6">
            {books.map((b) => (
              <BookCard key={b.id} b={b} locale={lang} />
            ))}
          </div>
        </section>
      )}
    </>
  )
}
