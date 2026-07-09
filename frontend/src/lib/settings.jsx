// Contexto global de idioma y divisa. Las traducciones viven aquí para no
// añadir dependencias; la conversión de divisa es aproximada (tipos diarios)
// y solo afecta a la visualización, nunca al precio real de la oferta.
import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const TRANSLATIONS = {
  es: {
    'form.roundtrip': 'Ida y vuelta',
    'form.oneway': 'Solo ida',
    'form.origin': 'Origen',
    'form.destination': 'Destino',
    'form.origin_ph': '¿Desde dónde?',
    'form.destination_ph': '¿A dónde?',
    'form.dates': 'Fechas',
    'form.pick_date': 'Elige fecha',
    'form.pick_dates': 'Elige fechas',
    'form.return_word': 'vuelta',
    'form.search': 'Buscar',
    'form.swap': 'Intercambiar origen y destino',
    'form.pax_class': 'Pasajeros y clase',
    'airport.all': 'Todos los aeropuertos',
    'airport.none': 'Sin resultados para «{q}»',
    'pax.adults': 'Adultos',
    'pax.adults_hint': 'Desde 12 años',
    'pax.children': 'Niños',
    'pax.children_hint': 'De 2 a 11 años',
    'pax.class': 'Clase',
    'pax.one': 'pasajero',
    'pax.many': 'pasajeros',
    'pax.add': 'Añadir',
    'pax.remove': 'Quitar',
    'cabin.economy': 'Turista',
    'cabin.premium_economy': 'Turista Premium',
    'cabin.business': 'Business',
    'cabin.first': 'Primera',
    'cal.prev': 'Mes anterior',
    'cal.next': 'Mes siguiente',
    'sort.best': 'Mejor',
    'sort.price': 'Más barato',
    'sort.duration': 'Más rápido',
    'sort.stops': 'Menos escalas',
    'results.filters': 'Filtros',
    'results.count': '{shown} de {total} vuelos',
    'results.cheapest_note': ' (mostrando los más baratos)',
    'results.cache': 'caché',
    'results.converted': 'Precios aproximados en {currency}',
    'results.none_title': 'Ningún vuelo cumple los filtros',
    'results.none_body':
      'Prueba a ampliar el precio máximo, permitir más escalas o quitar filtros de horario.',
    'results.show_more': 'Mostrar {n} más',
    'filters.reset': 'Restablecer',
    'filters.stops': 'Escalas',
    'filters.any': 'Cualquiera',
    'filters.direct': 'Solo directos',
    'filters.max1': 'Máximo 1 escala',
    'filters.max_price': 'Precio máximo',
    'filters.up_to': 'Hasta {price}',
    'filters.departure': 'Salida (ida)',
    'filters.airlines': 'Aerolíneas',
    'bucket.early': 'Madrugada',
    'bucket.morning': 'Mañana',
    'bucket.afternoon': 'Tarde',
    'bucket.evening': 'Noche',
    'offer.best': 'Mejor opción',
    'offer.cheapest': 'Más barato',
    'offer.fastest': 'Más rápido',
    'offer.direct': 'Directo',
    'offer.one_stop': '1 escala',
    'offer.n_stops': '{n} escalas',
    'offer.total': 'total',
    'offer.outbound': 'Ida',
    'offer.inbound': 'Vuelta',
    'offer.refundable': 'Reembolsable',
    'offer.non_refundable': 'No reembolsable',
    'offer.changes': 'Cambios permitidos',
    'offer.no_changes': 'Sin cambios',
    'offer.book_with': 'Reservar en {airline}',
    'offer.airline_site': 'Web de la aerolínea',
    'offer.gflights': 'Ver en Google Flights',
    'offer.book_hint': 'La reserva se completa fuera de FlightScout; los precios pueden variar.',
    'app.title_1': '¿A dónde quieres ',
    'app.title_hl': 'volar',
    'app.title_2': '?',
    'app.theme': 'Cambiar tema',
    'app.lang': 'Idioma',
    'app.currency': 'Divisa',
    'currency.original': 'Original',
    'error.title': 'No se pudo completar la búsqueda',
    'error.retry': 'Reintentar',
    'error.network': 'No se pudo conectar con el servidor. ¿Está el backend en marcha?',
    'error.generic': 'Ocurrió un error inesperado. Inténtalo de nuevo.',
    'empty.title': 'No se encontraron vuelos',
    'empty.body':
      'No hay ofertas para esa ruta y fechas. Prueba con otras fechas o aeropuertos cercanos.',
    _dates: {
      months: [
        'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
        'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
      ],
      monthsShort: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
      weekdaysMin: ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'],
      weekdayHeaders: ['L', 'M', 'X', 'J', 'V', 'S', 'D'],
    },
  },
  en: {
    'form.roundtrip': 'Round trip',
    'form.oneway': 'One way',
    'form.origin': 'From',
    'form.destination': 'To',
    'form.origin_ph': 'Where from?',
    'form.destination_ph': 'Where to?',
    'form.dates': 'Dates',
    'form.pick_date': 'Pick a date',
    'form.pick_dates': 'Pick dates',
    'form.return_word': 'return',
    'form.search': 'Search',
    'form.swap': 'Swap origin and destination',
    'form.pax_class': 'Passengers & class',
    'airport.all': 'All airports',
    'airport.none': 'No results for “{q}”',
    'pax.adults': 'Adults',
    'pax.adults_hint': 'Aged 12+',
    'pax.children': 'Children',
    'pax.children_hint': 'Aged 2–11',
    'pax.class': 'Class',
    'pax.one': 'passenger',
    'pax.many': 'passengers',
    'pax.add': 'Add',
    'pax.remove': 'Remove',
    'cabin.economy': 'Economy',
    'cabin.premium_economy': 'Premium Economy',
    'cabin.business': 'Business',
    'cabin.first': 'First',
    'cal.prev': 'Previous month',
    'cal.next': 'Next month',
    'sort.best': 'Best',
    'sort.price': 'Cheapest',
    'sort.duration': 'Fastest',
    'sort.stops': 'Fewest stops',
    'results.filters': 'Filters',
    'results.count': '{shown} of {total} flights',
    'results.cheapest_note': ' (showing the cheapest)',
    'results.cache': 'cached',
    'results.converted': 'Approximate prices in {currency}',
    'results.none_title': 'No flights match your filters',
    'results.none_body': 'Try raising the max price, allowing more stops or clearing time filters.',
    'results.show_more': 'Show {n} more',
    'filters.reset': 'Reset',
    'filters.stops': 'Stops',
    'filters.any': 'Any',
    'filters.direct': 'Non-stop only',
    'filters.max1': 'Max 1 stop',
    'filters.max_price': 'Max price',
    'filters.up_to': 'Up to {price}',
    'filters.departure': 'Departure (outbound)',
    'filters.airlines': 'Airlines',
    'bucket.early': 'Early',
    'bucket.morning': 'Morning',
    'bucket.afternoon': 'Afternoon',
    'bucket.evening': 'Evening',
    'offer.best': 'Best option',
    'offer.cheapest': 'Cheapest',
    'offer.fastest': 'Fastest',
    'offer.direct': 'Non-stop',
    'offer.one_stop': '1 stop',
    'offer.n_stops': '{n} stops',
    'offer.total': 'total',
    'offer.outbound': 'Outbound',
    'offer.inbound': 'Return',
    'offer.refundable': 'Refundable',
    'offer.non_refundable': 'Non-refundable',
    'offer.changes': 'Changes allowed',
    'offer.no_changes': 'No changes',
    'offer.book_with': 'Book on {airline}',
    'offer.airline_site': 'Airline website',
    'offer.gflights': 'View on Google Flights',
    'offer.book_hint': 'Booking is completed outside FlightScout; prices may vary.',
    'app.title_1': 'Where do you want to ',
    'app.title_hl': 'fly',
    'app.title_2': '?',
    'app.theme': 'Toggle theme',
    'app.lang': 'Language',
    'app.currency': 'Currency',
    'currency.original': 'Original',
    'error.title': 'The search could not be completed',
    'error.retry': 'Retry',
    'error.network': 'Could not reach the server. Is the backend running?',
    'error.generic': 'Something went wrong. Please try again.',
    'empty.title': 'No flights found',
    'empty.body': 'There are no offers for that route and dates. Try other dates or nearby airports.',
    _dates: {
      months: [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December',
      ],
      monthsShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      weekdaysMin: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      weekdayHeaders: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
    },
  },
}

export const LANGUAGES = [
  { code: 'es', label: 'Español' },
  { code: 'en', label: 'English' },
]

// '' = divisa original de la oferta, sin conversión
export const CURRENCIES = ['USD', 'EUR', 'GBP', 'COP', 'MXN', 'PEN', 'CLP', 'ARS', 'BRL']

const SettingsContext = createContext(null)

export function SettingsProvider({ children }) {
  const [lang, setLang] = useState(() => (localStorage.lang === 'en' ? 'en' : 'es'))
  const [currency, setCurrency] = useState(() => localStorage.currency || '')
  const [rates, setRates] = useState(null)

  useEffect(() => {
    localStorage.lang = lang
    document.documentElement.lang = lang
  }, [lang])

  useEffect(() => {
    localStorage.currency = currency
  }, [currency])

  useEffect(() => {
    fetch('/api/rates')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.rates && setRates(d.rates))
      .catch(() => {})
  }, [])

  const value = useMemo(() => {
    const dict = TRANSLATIONS[lang]

    function t(key, vars) {
      let text = dict[key] ?? TRANSLATIONS.es[key] ?? key
      if (vars) {
        for (const [k, v] of Object.entries(vars)) text = text.replaceAll(`{${k}}`, v)
      }
      return text
    }

    function convert(amount, from) {
      if (amount == null) return null
      const canConvert =
        currency && currency !== from && rates && rates[from] != null && rates[currency] != null
      if (!canConvert) return { amount, currency: from || 'USD', converted: false }
      return { amount: (amount / rates[from]) * rates[currency], currency, converted: true }
    }

    function money(amount, from) {
      const result = convert(amount, from || 'USD')
      if (!result) return '—'
      return new Intl.NumberFormat(lang === 'es' ? 'es-ES' : 'en-US', {
        style: 'currency',
        currency: result.currency,
        maximumFractionDigits: 0,
      }).format(result.amount)
    }

    return { lang, setLang, currency, setCurrency, rates, t, convert, money, dnames: dict._dates }
  }, [lang, currency, rates])

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export function useSettings() {
  return useContext(SettingsContext)
}
