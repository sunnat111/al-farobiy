/**
 * The research areas ("Tadqiqot va nazariya"). The keys match the "Tadqiqot yoʻnalishi" choice
 * in the admin panel (backend/app/models.py, RESEARCH_SERIES). `id` is the anchor on the research page.
 */
export function researchAreas(t) {
  return [
    { id: 'davlatchilik', key: 'national-statehood', title: t.labels.statehood, desc: t.navDesc.statehood, tone: 'from-terracotta-700 to-brand-900' },
    { id: 'manaviyat', key: 'national-spirituality', title: t.labels.spirituality, desc: t.navDesc.spirituality, tone: 'from-brand-600 to-brand-950' },
    { id: 'madaniyat', key: 'national-culture', title: t.labels.culture, desc: t.navDesc.culture, tone: 'from-turquoise-700 to-brand-900' },
    { id: 'iqtisod', key: 'economic-models', title: t.labels.economy, desc: t.navDesc.economy, tone: 'from-brand-800 to-brand-950' },
  ]
}

export function seriesLabel(t, series) {
  return researchAreas(t).find((a) => a.key === series)?.title
}
