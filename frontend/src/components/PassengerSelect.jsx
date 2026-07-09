import { useEffect, useRef, useState } from 'react'
import { Minus, Plus, Users } from 'lucide-react'
import { useSettings } from '../lib/settings'

const CABIN_VALUES = ['economy', 'premium_economy', 'business', 'first']

function Counter({ label, hint, value, min, max, onChange, t }) {
  return (
    <div className="flex items-center justify-between gap-6 py-2">
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">{hint}</p>
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={value <= min}
          onClick={() => onChange(value - 1)}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 transition
                     hover:border-blue-500 hover:text-blue-600 disabled:opacity-30 disabled:hover:border-slate-200
                     disabled:hover:text-inherit dark:border-slate-700"
          aria-label={`${t('pax.remove')} ${label.toLowerCase()}`}
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="w-4 text-center text-sm font-semibold">{value}</span>
        <button
          type="button"
          disabled={value >= max}
          onClick={() => onChange(value + 1)}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 transition
                     hover:border-blue-500 hover:text-blue-600 disabled:opacity-30 disabled:hover:border-slate-200
                     disabled:hover:text-inherit dark:border-slate-700"
          aria-label={`${t('pax.add')} ${label.toLowerCase()}`}
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}

export default function PassengerSelect({ passengers, cabinClass, onChange }) {
  const { t } = useSettings()
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)

  useEffect(() => {
    function onClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  const total = passengers.adults + passengers.children
  const summary = `${total} ${total === 1 ? t('pax.one') : t('pax.many')} · ${t(`cabin.${cabinClass}`)}`

  return (
    <div ref={containerRef} className="relative">
      <label className="mb-1 block text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
        {t('form.pax_class')}
      </label>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex h-12 w-full items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-left
                   text-sm font-medium transition outline-none focus:border-blue-500 focus:ring-2
                   focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900"
      >
        <Users className="h-4 w-4 shrink-0 text-slate-400" />
        <span className="truncate">{summary}</span>
      </button>

      {open && (
        <div className="animate-pop-in absolute z-30 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-700 dark:bg-slate-900">
          <Counter
            label={t('pax.adults')}
            hint={t('pax.adults_hint')}
            value={passengers.adults}
            min={1}
            max={9}
            onChange={(v) => onChange({ passengers: { ...passengers, adults: v }, cabinClass })}
            t={t}
          />
          <Counter
            label={t('pax.children')}
            hint={t('pax.children_hint')}
            value={passengers.children}
            min={0}
            max={8}
            onChange={(v) => onChange({ passengers: { ...passengers, children: v }, cabinClass })}
            t={t}
          />
          <div className="mt-3 border-t border-slate-100 pt-3 dark:border-slate-800">
            <p className="mb-2 text-sm font-medium">{t('pax.class')}</p>
            <div className="grid grid-cols-2 gap-2">
              {CABIN_VALUES.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => onChange({ passengers, cabinClass: value })}
                  className={`rounded-lg border px-2 py-1.5 text-xs font-medium transition ${
                    cabinClass === value
                      ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                      : 'border-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-600'
                  }`}
                >
                  {t(`cabin.${value}`)}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
