// Helpers de formato. Los horarios de Duffel son locales al aeropuerto y sin
// zona horaria, así que se leen directamente del string ISO sin convertir.
// El formato de dinero vive en settings.jsx (depende de idioma y divisa).

export function timeFromISO(iso) {
  return iso ? iso.slice(11, 16) : '--:--'
}

export function dateFromISO(iso) {
  return iso ? iso.slice(0, 10) : null
}

export function formatDuration(minutes) {
  if (minutes == null) return '—'
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m} min`
  return m === 0 ? `${h} h` : `${h} h ${m} min`
}

export function dayDiff(departIso, arriveIso) {
  const a = dateFromISO(departIso)
  const b = dateFromISO(arriveIso)
  if (!a || !b || a === b) return 0
  return Math.round((new Date(b) - new Date(a)) / 86400000)
}

export function stopsLabel(stops, t) {
  if (stops === 0) return t('offer.direct')
  if (stops === 1) return t('offer.one_stop')
  return t('offer.n_stops', { n: stops })
}

export function formatDateShort(ymd, dnames) {
  if (!ymd) return ''
  const [y, m, d] = ymd.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  return `${dnames.weekdaysMin[date.getDay()]} ${d} ${dnames.monthsShort[m - 1]}`
}
