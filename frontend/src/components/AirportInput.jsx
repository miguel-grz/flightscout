import { useEffect, useRef, useState } from 'react'
import { Loader2, MapPin, Plane } from 'lucide-react'
import { suggestPlaces } from '../lib/api'
import { useSettings } from '../lib/settings'

export default function AirportInput({ label, icon: Icon, value, onChange, placeholder }) {
  const { t } = useSettings()
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [highlighted, setHighlighted] = useState(0)
  const containerRef = useRef(null)
  const abortRef = useRef(null)

  useEffect(() => {
    function onClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([])
      setLoading(false)
      return
    }
    setLoading(true)
    const timer = setTimeout(async () => {
      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller
      try {
        const places = await suggestPlaces(query.trim(), controller.signal)
        setSuggestions(places)
        setHighlighted(0)
      } catch (err) {
        if (err.name !== 'AbortError') setSuggestions([])
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }, 250)
    return () => clearTimeout(timer)
  }, [query])

  function select(place) {
    onChange(place)
    setQuery('')
    setOpen(false)
  }

  function onKeyDown(e) {
    if (!open || suggestions.length === 0) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlighted((h) => Math.min(h + 1, suggestions.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlighted((h) => Math.max(h - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      select(suggestions[highlighted])
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  const displayValue = open ? query : value ? `${value.city_name} (${value.iata_code})` : ''

  return (
    <div ref={containerRef} className="relative">
      <label className="mb-1 block text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
        {label}
      </label>
      <div className="relative">
        <Icon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={displayValue}
          placeholder={placeholder}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => {
            setOpen(true)
            setQuery('')
          }}
          onKeyDown={onKeyDown}
          className="h-12 w-full rounded-xl border border-slate-200 bg-white pr-3 pl-9 text-sm font-medium
                     transition outline-none placeholder:font-normal placeholder:text-slate-400
                     focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20
                     dark:border-slate-700 dark:bg-slate-900 dark:focus:border-blue-400"
        />
        {loading && (
          <Loader2 className="absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 animate-spin text-blue-500" />
        )}
      </div>

      {open && suggestions.length > 0 && (
        <ul className="animate-pop-in absolute z-30 mt-2 max-h-72 w-full min-w-64 overflow-auto rounded-xl border border-slate-200 bg-white py-1 shadow-xl dark:border-slate-700 dark:bg-slate-900">
          {suggestions.map((place, i) => (
            <li key={place.id}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => select(place)}
                onMouseEnter={() => setHighlighted(i)}
                className={`flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm transition-colors ${
                  i === highlighted ? 'bg-blue-50 dark:bg-blue-950/50' : ''
                }`}
              >
                {place.type === 'city' ? (
                  <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
                ) : (
                  <Plane className="h-4 w-4 shrink-0 text-slate-400" />
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{place.name}</span>
                  <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                    {place.type === 'city' ? t('airport.all') : place.city_name}
                    {place.country_code ? ` · ${place.country_code}` : ''}
                  </span>
                </span>
                <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {place.iata_code}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {open && !loading && query.trim().length >= 2 && suggestions.length === 0 && (
        <div className="animate-pop-in absolute z-30 mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-500 shadow-xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
          {t('airport.none', { q: query })}
        </div>
      )}
    </div>
  )
}
