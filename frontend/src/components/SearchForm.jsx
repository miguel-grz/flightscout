import { useState } from 'react'
import { ArrowLeftRight, PlaneLanding, PlaneTakeoff, Search } from 'lucide-react'
import AirportInput from './AirportInput'
import DatePicker from './DatePicker'
import PassengerSelect from './PassengerSelect'
import { useSettings } from '../lib/settings'

export default function SearchForm({ onSearch, loading }) {
  const { t } = useSettings()
  const [tripType, setTripType] = useState('roundtrip')
  const [origin, setOrigin] = useState(null)
  const [destination, setDestination] = useState(null)
  const [departure, setDeparture] = useState(null)
  const [retDate, setRetDate] = useState(null)
  const [passengers, setPassengers] = useState({ adults: 1, children: 0 })
  const [cabinClass, setCabinClass] = useState('economy')

  const canSearch =
    origin &&
    destination &&
    departure &&
    (tripType === 'oneway' || retDate) &&
    origin.iata_code !== destination.iata_code &&
    !loading

  function swap() {
    setOrigin(destination)
    setDestination(origin)
  }

  function submit(e) {
    e.preventDefault()
    if (!canSearch) return
    onSearch({
      origin: origin.iata_code,
      destination: destination.iata_code,
      departure_date: departure,
      return_date: tripType === 'roundtrip' ? retDate : null,
      passengers,
      cabin_class: cabinClass,
      // Solo para la cabecera de resultados, el backend los ignora
      _originLabel: origin.city_name,
      _destinationLabel: destination.city_name,
    })
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-3xl border border-slate-200/70 bg-white p-5 shadow-lg shadow-slate-200/50
                 sm:p-6 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/30"
    >
      <div className="mb-4 flex gap-1 rounded-full bg-slate-100 p-1 text-sm font-medium w-fit dark:bg-slate-800">
        {[
          ['roundtrip', t('form.roundtrip')],
          ['oneway', t('form.oneway')],
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => {
              setTripType(value)
              if (value === 'oneway') setRetDate(null)
            }}
            className={`rounded-full px-4 py-1.5 transition ${
              tripType === value
                ? 'bg-white shadow-sm dark:bg-slate-700'
                : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto_1fr_1.1fr_1fr_auto] md:items-end">
        <AirportInput
          label={t('form.origin')}
          icon={PlaneTakeoff}
          value={origin}
          onChange={setOrigin}
          placeholder={t('form.origin_ph')}
        />
        <button
          type="button"
          onClick={swap}
          aria-label={t('form.swap')}
          className="mx-auto mb-1.5 hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border
                     border-slate-200 text-slate-500 transition hover:rotate-180 hover:border-blue-500
                     hover:text-blue-600 md:flex dark:border-slate-700 dark:text-slate-400"
        >
          <ArrowLeftRight className="h-4 w-4" />
        </button>
        <AirportInput
          label={t('form.destination')}
          icon={PlaneLanding}
          value={destination}
          onChange={setDestination}
          placeholder={t('form.destination_ph')}
        />
        <DatePicker
          tripType={tripType}
          departure={departure}
          retDate={retDate}
          onChange={({ departure: dep, retDate: ret }) => {
            setDeparture(dep)
            setRetDate(ret)
          }}
        />
        <PassengerSelect
          passengers={passengers}
          cabinClass={cabinClass}
          onChange={({ passengers: p, cabinClass: c }) => {
            setPassengers(p)
            setCabinClass(c)
          }}
        />
        <button
          type="submit"
          disabled={!canSearch}
          className="flex h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 text-sm
                     font-semibold text-white shadow-lg shadow-blue-600/25 transition
                     hover:bg-blue-700 active:scale-[0.98] disabled:cursor-not-allowed
                     disabled:opacity-40 disabled:shadow-none"
        >
          <Search className="h-4 w-4" />
          {t('form.search')}
        </button>
      </div>
    </form>
  )
}
