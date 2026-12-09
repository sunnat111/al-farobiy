const monthsUz = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr']
const monthsEn = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const monthsRu = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря']
const monthsRuShort = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек']
const months = (locale) => (locale === 'uz' ? monthsUz : locale === 'ru' ? monthsRu : monthsEn)

const TZ_OFFSET = 5 * 60 // Asia/Tashkent, UTC+5, no DST

function tashkent(d) {
  const date = typeof d === 'string' ? new Date(d) : d
  return new Date(date.getTime() + TZ_OFFSET * 60_000)
}

export function formatDate(d, locale, opts = {}) {
  if (!d) return ''
  const t = tashkent(d)
  const day = t.getUTCDate()
  const month = months(locale)[t.getUTCMonth()]
  const year = t.getUTCFullYear()
  const showYear = opts.year ?? true
  const time = opts.time ? `, ${String(t.getUTCHours()).padStart(2, '0')}:${String(t.getUTCMinutes()).padStart(2, '0')}` : ''
  if (locale === 'uz') return `${showYear ? `${year}-yil ` : ''}${day}-${month}${time}`
  if (locale === 'ru') return `${day} ${month}${showYear ? ` ${year} г.` : ''}${time}`
  return `${day} ${month}${showYear ? ` ${year}` : ''}${time}`
}

export function dayMonth(d, locale) {
  const t = tashkent(d)
  const short = locale === 'ru' ? monthsRuShort[t.getUTCMonth()] : months(locale)[t.getUTCMonth()].slice(0, 3)
  return { day: t.getUTCDate(), month: short }
}

export function wordCount(text) {
  return text.trim().split(/\s+/).filter(Boolean).length
}

export function isPast(d) {
  return d ? new Date(d).getTime() < Date.now() : false
}
