import { useEffect, useState } from 'react'
import { CloudOff, Coins, Globe, Moon, Plane, Sun } from 'lucide-react'
import SearchForm from './components/SearchForm'
import Results from './components/Results'
import { SkeletonResults } from './components/SkeletonCard'
import { searchFlights } from './lib/api'
import { formatDateShort } from './lib/format'
import { CURRENCIES, LANGUAGES, useSettings } from './lib/settings'

function useTheme() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.theme = dark ? 'dark' : 'light'
  }, [dark])
  return [dark, setDark]
}

function HeaderSelect({ icon: Icon, value, onChange, options, label }) {
  return (
    <label className="flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-sm font-medium
                      text-slate-500 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800">
      <Icon className="h-4 w-4" />
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="cursor-pointer appearance-none bg-transparent outline-none dark:[&>option]:bg-slate-900"
      >
        {options.map(({ value: v, label: optionLabel }) => (
          <option key={v} value={v}>
            {optionLabel}
          </option>
        ))}
      </select>
    </label>
  )
}

export default function App() {
  const { t, lang, setLang, currency, setCurrency, dnames } = useSettings()
  const [dark, setDark] = useTheme()
  const [lastSearch, setLastSearch] = useState(null)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [searchKey, setSearchKey] = useState(0)

  async function handleSearch(params) {
    const { _originLabel, _destinationLabel, ...request } = params
    setLoading(true)
    setError(null)
    setData(null)
    setLastSearch(params)
    try {
      const result = await searchFlights(request)
      setData(result)
      setSearchKey((k) => k + 1)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const errorText =
    error === '__network__' ? t('error.network') : error === '__generic__' ? t('error.generic') : error

  const hasSearched = loading || data || error

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200/70 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Plane className="h-4.5 w-4.5" />
            </span>
            <span className="text-lg font-bold tracking-tight">
              Flight<span className="text-blue-600 dark:text-blue-400">Scout</span>
            </span>
          </div>
          <div className="flex items-center gap-1">
            <HeaderSelect
              icon={Globe}
              value={lang}
              onChange={setLang}
              label={t('app.lang')}
              options={LANGUAGES.map(({ code, label }) => ({ value: code, label }))}
            />
            <HeaderSelect
              icon={Coins}
              value={currency}
              onChange={setCurrency}
              label={t('app.currency')}
              options={[
                { value: '', label: t('currency.original') },
                ...CURRENCIES.map((c) => ({ value: c, label: c })),
              ]}
            />
            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              aria-label={t('app.theme')}
              className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500
                         transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              {dark ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-20">
        <section className={`transition-all ${hasSearched ? 'py-6' : 'py-14 sm:py-20'}`}>
          {!hasSearched && (
            <h1 className="animate-fade-up mb-8 text-center text-3xl font-extrabold tracking-tight sm:text-4xl">
              {t('app.title_1')}
              <span className="text-blue-600 dark:text-blue-400">{t('app.title_hl')}</span>
              {t('app.title_2')}
            </h1>
          )}
          <SearchForm onSearch={handleSearch} loading={loading} />
        </section>

        {lastSearch && (
          <p className="mb-5 text-sm text-slate-500 dark:text-slate-400">
            {lastSearch._originLabel} → {lastSearch._destinationLabel} ·{' '}
            {formatDateShort(lastSearch.departure_date, dnames)}
            {lastSearch.return_date
              ? ` — ${formatDateShort(lastSearch.return_date, dnames)}`
              : ''}
          </p>
        )}

        {loading && <SkeletonResults />}

        {error && (
          <div className="animate-fade-up flex flex-col items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-6 py-12 text-center dark:border-red-900 dark:bg-red-950/40">
            <CloudOff className="h-10 w-10 text-red-400" />
            <p className="font-semibold text-red-700 dark:text-red-300">{t('error.title')}</p>
            <p className="max-w-md text-sm text-red-600/80 dark:text-red-400/80">{errorText}</p>
            <button
              type="button"
              onClick={() => handleSearch(lastSearch)}
              className="mt-1 rounded-full bg-red-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
            >
              {t('error.retry')}
            </button>
          </div>
        )}

        {data && data.offers.length === 0 && (
          <div className="animate-fade-up flex flex-col items-center gap-3 rounded-2xl border border-slate-200/70 bg-white px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900">
            <Plane className="h-10 w-10 rotate-45 text-slate-300 dark:text-slate-600" />
            <p className="font-semibold">{t('empty.title')}</p>
            <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">{t('empty.body')}</p>
          </div>
        )}

        {data && data.offers.length > 0 && <Results key={searchKey} data={data} />}
      </main>
    </div>
  )
}
