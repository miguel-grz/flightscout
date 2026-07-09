import { useSettings } from '../lib/settings'

const TIME_BUCKETS = [
  { id: 'early', range: '00–06' },
  { id: 'morning', range: '06–12' },
  { id: 'afternoon', range: '12–18' },
  { id: 'evening', range: '18–24' },
]

export function bucketOf(iso) {
  const hour = Number(iso?.slice(11, 13) ?? 0)
  if (hour < 6) return 'early'
  if (hour < 12) return 'morning'
  if (hour < 18) return 'afternoon'
  return 'evening'
}

function Section({ title, children }) {
  return (
    <div className="border-b border-slate-100 py-4 first:pt-0 last:border-0 dark:border-slate-800">
      <h3 className="mb-3 text-sm font-semibold">{title}</h3>
      {children}
    </div>
  )
}

export default function FiltersSidebar({ filters, onChange, airlines, priceBounds, currency }) {
  const { t, money } = useSettings()
  const { stops, maxPrice, airlines: selectedAirlines, timeBuckets } = filters

  function toggleSet(set, value) {
    const next = new Set(set)
    if (next.has(value)) next.delete(value)
    else next.add(value)
    return next
  }

  return (
    <aside className="rounded-2xl border border-slate-200/70 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-1 flex items-center justify-between">
        <h2 className="font-semibold">{t('results.filters')}</h2>
        <button
          type="button"
          onClick={() =>
            onChange({
              stops: 'any',
              maxPrice: priceBounds.max,
              airlines: new Set(),
              timeBuckets: new Set(),
            })
          }
          className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
        >
          {t('filters.reset')}
        </button>
      </div>

      <Section title={t('filters.stops')}>
        <div className="space-y-2">
          {[
            ['any', t('filters.any')],
            ['0', t('filters.direct')],
            ['1', t('filters.max1')],
          ].map(([value, label]) => (
            <label key={value} className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="radio"
                name="stops"
                checked={stops === value}
                onChange={() => onChange({ ...filters, stops: value })}
                className="accent-blue-600"
              />
              {label}
            </label>
          ))}
        </div>
      </Section>

      <Section title={t('filters.max_price')}>
        <input
          type="range"
          min={priceBounds.min}
          max={priceBounds.max}
          value={maxPrice}
          onChange={(e) => onChange({ ...filters, maxPrice: Number(e.target.value) })}
        />
        <p className="mt-1 text-sm font-medium text-slate-600 dark:text-slate-300">
          {t('filters.up_to', { price: money(maxPrice, currency) })}
        </p>
      </Section>

      <Section title={t('filters.departure')}>
        <div className="grid grid-cols-2 gap-2">
          {TIME_BUCKETS.map(({ id, range }) => (
            <button
              key={id}
              type="button"
              onClick={() => onChange({ ...filters, timeBuckets: toggleSet(timeBuckets, id) })}
              className={`rounded-lg border px-2 py-1.5 text-xs font-medium transition ${
                timeBuckets.has(id)
                  ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                  : 'border-slate-200 text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:text-slate-300'
              }`}
            >
              {t(`bucket.${id}`)}
              <span className="block text-[10px] font-normal opacity-70">{range} h</span>
            </button>
          ))}
        </div>
      </Section>

      <Section title={t('filters.airlines')}>
        <div className="max-h-48 space-y-2 overflow-auto pr-1">
          {airlines.map((airline) => (
            <label
              key={airline.iata_code || airline.name}
              className="flex cursor-pointer items-center gap-2 text-sm"
            >
              <input
                type="checkbox"
                checked={selectedAirlines.size === 0 || selectedAirlines.has(airline.iata_code)}
                onChange={() => {
                  // Con el set vacío se muestran todas; el primer clic deja solo el resto
                  const base =
                    selectedAirlines.size === 0
                      ? new Set(airlines.map((a) => a.iata_code))
                      : selectedAirlines
                  const next = toggleSet(base, airline.iata_code)
                  onChange({
                    ...filters,
                    airlines: next.size === airlines.length ? new Set() : next,
                  })
                }}
                className="accent-blue-600"
              />
              <span className="min-w-0 flex-1 truncate">{airline.name}</span>
              <span className="text-xs text-slate-400">{airline.count}</span>
            </label>
          ))}
        </div>
      </Section>
    </aside>
  )
}
