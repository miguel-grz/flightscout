import { useMemo, useState } from 'react'
import { SearchX, SlidersHorizontal, Zap } from 'lucide-react'
import FiltersSidebar, { bucketOf } from './FiltersSidebar'
import OfferCard from './OfferCard'
import { useSettings } from '../lib/settings'

const SORT_IDS = ['best', 'price', 'duration', 'stops']

const PAGE_SIZE = 20

export default function Results({ data }) {
  const { t, currency, rates } = useSettings()
  const { offers, total_found: totalFound, cached } = data
  const [sort, setSort] = useState('best')
  const [visible, setVisible] = useState(PAGE_SIZE)
  const [showFiltersMobile, setShowFiltersMobile] = useState(false)

  const priceBounds = useMemo(() => {
    const prices = offers.map((o) => o.total_amount).filter((p) => p != null)
    return {
      min: Math.floor(Math.min(...prices, 0)),
      max: Math.ceil(Math.max(...prices, 1)),
    }
  }, [offers])

  const [filters, setFilters] = useState({
    stops: 'any',
    maxPrice: priceBounds.max,
    airlines: new Set(),
    timeBuckets: new Set(),
  })

  const airlines = useMemo(() => {
    const byCode = new Map()
    for (const offer of offers) {
      const key = offer.airline.iata_code || offer.airline.name
      const entry = byCode.get(key) || { ...offer.airline, count: 0 }
      entry.count += 1
      byCode.set(key, entry)
    }
    return [...byCode.values()].sort((a, b) => b.count - a.count)
  }, [offers])

  const filtered = useMemo(() => {
    return offers.filter((offer) => {
      if (filters.stops !== 'any' && offer.max_stops > Number(filters.stops)) return false
      if (offer.total_amount != null && offer.total_amount > filters.maxPrice) return false
      if (filters.airlines.size > 0 && !filters.airlines.has(offer.airline.iata_code)) return false
      if (
        filters.timeBuckets.size > 0 &&
        !filters.timeBuckets.has(bucketOf(offer.slices[0]?.departing_at))
      )
        return false
      return true
    })
  }, [offers, filters])

  const highlights = useMemo(() => {
    if (filtered.length === 0) return {}
    let cheapest = filtered[0]
    let fastest = filtered[0]
    for (const offer of filtered) {
      if ((offer.total_amount ?? Infinity) < (cheapest.total_amount ?? Infinity)) cheapest = offer
      if (
        (offer.total_duration_minutes ?? Infinity) < (fastest.total_duration_minutes ?? Infinity)
      )
        fastest = offer
    }
    // "Mejor": equilibrio precio (70 %) / duración (30 %) sobre los mínimos
    let best = filtered[0]
    let bestScore = Infinity
    for (const offer of filtered) {
      if (offer.total_amount == null || offer.total_duration_minutes == null) continue
      const score =
        (offer.total_amount / (cheapest.total_amount || 1)) * 0.7 +
        (offer.total_duration_minutes / (fastest.total_duration_minutes || 1)) * 0.3
      if (score < bestScore) {
        bestScore = score
        best = offer
      }
    }
    return { cheapest: cheapest.id, fastest: fastest.id, best: best.id }
  }, [filtered])

  const sorted = useMemo(() => {
    const list = [...filtered]
    if (sort === 'price') {
      list.sort((a, b) => (a.total_amount ?? Infinity) - (b.total_amount ?? Infinity))
    } else if (sort === 'duration') {
      list.sort(
        (a, b) => (a.total_duration_minutes ?? Infinity) - (b.total_duration_minutes ?? Infinity),
      )
    } else if (sort === 'stops') {
      list.sort(
        (a, b) => a.max_stops - b.max_stops || (a.total_amount ?? 0) - (b.total_amount ?? 0),
      )
    } else {
      const minPrice = Math.min(...list.map((o) => o.total_amount ?? Infinity), Infinity)
      const minDuration = Math.min(
        ...list.map((o) => o.total_duration_minutes ?? Infinity),
        Infinity,
      )
      const score = (o) =>
        o.total_amount == null || o.total_duration_minutes == null
          ? Infinity
          : (o.total_amount / (minPrice || 1)) * 0.7 +
            (o.total_duration_minutes / (minDuration || 1)) * 0.3
      list.sort((a, b) => score(a) - score(b))
    }
    return list
  }, [filtered, sort])

  function badgesFor(offer) {
    const badges = []
    if (offer.id === highlights.best) badges.push('best')
    if (offer.id === highlights.cheapest) badges.push('cheapest')
    if (offer.id === highlights.fastest) badges.push('fastest')
    return badges
  }

  const offerCurrency = offers[0]?.total_currency
  const showingConverted =
    currency && offerCurrency && currency !== offerCurrency && rates?.[offerCurrency] != null

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[280px_1fr]">
      <div className={`${showFiltersMobile ? 'block' : 'hidden'} lg:block`}>
        <FiltersSidebar
          filters={filters}
          onChange={(f) => {
            setFilters(f)
            setVisible(PAGE_SIZE)
          }}
          airlines={airlines}
          priceBounds={priceBounds}
          currency={offerCurrency}
        />
      </div>

      <div>
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {SORT_IDS.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setSort(id)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                sort === id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700 dark:hover:bg-slate-800'
              }`}
            >
              {t(`sort.${id}`)}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setShowFiltersMobile((s) => !s)}
            className="ml-auto flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm
                       font-medium text-slate-600 ring-1 ring-slate-200 lg:hidden dark:bg-slate-900
                       dark:text-slate-300 dark:ring-slate-700"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {t('results.filters')}
          </button>
        </div>

        <p className="mb-3 flex flex-wrap items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
          {t('results.count', { shown: filtered.length, total: totalFound ?? offers.length })}
          {totalFound > offers.length && t('results.cheapest_note')}
          {cached && (
            <span className="flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-950 dark:text-amber-400">
              <Zap className="h-3 w-3" /> {t('results.cache')}
            </span>
          )}
          {showingConverted && (
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {t('results.converted', { currency })}
            </span>
          )}
        </p>

        {sorted.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-slate-200/70 bg-white px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900">
            <SearchX className="h-10 w-10 text-slate-300 dark:text-slate-600" />
            <p className="font-semibold">{t('results.none_title')}</p>
            <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">
              {t('results.none_body')}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {sorted.slice(0, visible).map((offer, i) => (
              <OfferCard
                key={offer.id}
                offer={offer}
                badges={badgesFor(offer)}
                style={{ animationDelay: `${Math.min(i, 10) * 40}ms` }}
              />
            ))}
            {visible < sorted.length && (
              <button
                type="button"
                onClick={() => setVisible((v) => v + PAGE_SIZE)}
                className="w-full rounded-2xl border border-dashed border-slate-300 py-3 text-sm
                           font-medium text-slate-500 transition hover:border-blue-400 hover:text-blue-600
                           dark:border-slate-700 dark:text-slate-400"
              >
                {t('results.show_more', { n: Math.min(PAGE_SIZE, sorted.length - visible) })}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
