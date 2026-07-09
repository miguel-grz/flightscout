import { useState } from 'react'
import { ChevronDown, CircleCheck, Clock, ExternalLink } from 'lucide-react'
import { dayDiff, formatDuration, stopsLabel, timeFromISO } from '../lib/format'
import { airlineSiteUrl, googleFlightsUrl } from '../lib/booking'
import { useSettings } from '../lib/settings'

function AirlineLogo({ airline, size = 'h-9 w-9' }) {
  const [failed, setFailed] = useState(false)
  if (!airline?.logo_url || failed) {
    return (
      <div
        className={`${size} flex shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300`}
      >
        {airline?.iata_code || '??'}
      </div>
    )
  }
  return (
    <div className={`${size} flex shrink-0 items-center justify-center rounded-full bg-white p-1 ring-1 ring-slate-200 dark:ring-slate-700`}>
      <img
        src={airline.logo_url}
        alt={airline.name || ''}
        onError={() => setFailed(true)}
        className="h-full w-full object-contain"
      />
    </div>
  )
}

function SliceRow({ slice, t }) {
  const extraDays = dayDiff(slice.departing_at, slice.arriving_at)
  return (
    <div className="flex items-center gap-3 sm:gap-5">
      <div className="w-14 shrink-0 text-right">
        <p className="text-base font-semibold sm:text-lg">{timeFromISO(slice.departing_at)}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">{slice.origin.iata_code}</p>
      </div>
      <div className="flex min-w-0 flex-1 flex-col items-center px-1">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {formatDuration(slice.duration_minutes)}
        </p>
        <div className="relative my-1 h-px w-full bg-slate-300 dark:bg-slate-600">
          {Array.from({ length: slice.stops }).map((_, i) => (
            <span
              key={i}
              className="absolute top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-slate-400 dark:bg-slate-500"
              style={{ left: `${((i + 1) / (slice.stops + 1)) * 100}%` }}
            />
          ))}
        </div>
        <p
          className={`text-xs font-medium ${
            slice.stops === 0
              ? 'text-emerald-600 dark:text-emerald-400'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          {stopsLabel(slice.stops, t)}
        </p>
      </div>
      <div className="w-14 shrink-0">
        <p className="text-base font-semibold sm:text-lg">
          {timeFromISO(slice.arriving_at)}
          {extraDays > 0 && (
            <sup className="ml-0.5 text-xs font-medium text-orange-500">+{extraDays}</sup>
          )}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">{slice.destination.iata_code}</p>
      </div>
    </div>
  )
}

function SegmentDetail({ segment }) {
  return (
    <div className="flex gap-3 text-sm">
      <div className="flex flex-col items-center pt-1.5">
        <span className="h-2 w-2 rounded-full border-2 border-slate-400" />
        <span className="w-px flex-1 bg-slate-300 dark:bg-slate-600" />
        <span className="h-2 w-2 rounded-full bg-slate-400" />
      </div>
      <div className="flex-1 space-y-2 pb-1">
        <p>
          <span className="font-semibold">{timeFromISO(segment.departing_at)}</span>{' '}
          {segment.origin.name} ({segment.origin.iata_code})
        </p>
        <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <Clock className="h-3 w-3" />
          {formatDuration(segment.duration_minutes)} · {segment.airline.name} {segment.flight_number}
          {segment.aircraft ? ` · ${segment.aircraft}` : ''}
        </p>
        <p>
          <span className="font-semibold">{timeFromISO(segment.arriving_at)}</span>{' '}
          {segment.destination.name} ({segment.destination.iata_code})
        </p>
      </div>
    </div>
  )
}

const BADGE_STYLES = {
  best: 'bg-blue-600 text-white',
  cheapest: 'bg-emerald-600 text-white',
  fastest: 'bg-violet-600 text-white',
}

export default function OfferCard({ offer, badges = [], style }) {
  const { t, money } = useSettings()
  const [expanded, setExpanded] = useState(false)

  const airlineUrl = airlineSiteUrl(offer.airline)
  const gflightsUrl = googleFlightsUrl(offer)

  return (
    <article
      style={style}
      className={`animate-fade-up rounded-2xl border bg-white transition-shadow hover:shadow-md dark:bg-slate-900 ${
        badges.includes('best')
          ? 'border-blue-400 ring-1 ring-blue-400/40 dark:border-blue-600'
          : 'border-slate-200/70 dark:border-slate-800'
      }`}
    >
      {badges.length > 0 && (
        <div className="flex gap-2 px-5 pt-4">
          {badges.map((b) => (
            <span
              key={b}
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${BADGE_STYLES[b]}`}
            >
              {t(`offer.${b}`)}
            </span>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        className="flex w-full items-center gap-4 p-5 text-left"
      >
        <div className="hidden sm:block">
          <AirlineLogo airline={offer.airline} />
        </div>
        <div className="min-w-0 flex-1 space-y-3">
          {offer.slices.map((slice, i) => (
            <SliceRow key={i} slice={slice} t={t} />
          ))}
          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
            {offer.airline.name || '—'}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1 pl-2">
          <p className="text-lg font-bold sm:text-xl">
            {money(offer.total_amount, offer.total_currency)}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {formatDuration(offer.total_duration_minutes)} {t('offer.total')}
          </p>
          <ChevronDown
            className={`mt-1 h-4 w-4 text-slate-400 transition-transform ${expanded ? 'rotate-180' : ''}`}
          />
        </div>
      </button>

      {expanded && (
        <div className="animate-pop-in space-y-5 border-t border-slate-100 px-5 py-4 dark:border-slate-800">
          {offer.slices.map((slice, i) => (
            <div key={i}>
              <p className="mb-3 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                {t(i === 0 ? 'offer.outbound' : 'offer.inbound')} · {slice.origin.city_name} →{' '}
                {slice.destination.city_name}
              </p>
              <div className="space-y-4">
                {slice.segments.map((segment, j) => (
                  <SegmentDetail key={j} segment={segment} />
                ))}
              </div>
            </div>
          ))}

          <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            {offer.conditions.refundable != null && (
              <span className="flex items-center gap-1">
                <CircleCheck className="h-3.5 w-3.5" />
                {t(offer.conditions.refundable ? 'offer.refundable' : 'offer.non_refundable')}
              </span>
            )}
            {offer.conditions.changeable != null && (
              <span className="flex items-center gap-1">
                <CircleCheck className="h-3.5 w-3.5" />
                {t(offer.conditions.changeable ? 'offer.changes' : 'offer.no_changes')}
              </span>
            )}
          </div>

          <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              {airlineUrl && (
                <a
                  href={airlineUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-2 text-xs
                             font-semibold text-white transition hover:bg-blue-700"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  {t('offer.book_with', { airline: offer.airline.name || t('offer.airline_site') })}
                </a>
              )}
              {gflightsUrl && (
                <a
                  href={gflightsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 rounded-full border border-slate-200 px-4 py-2
                             text-xs font-semibold text-slate-600 transition hover:border-blue-500
                             hover:text-blue-600 dark:border-slate-700 dark:text-slate-300"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  {t('offer.gflights')}
                </a>
              )}
            </div>
            <p className="mt-2 text-[11px] text-slate-400 dark:text-slate-500">
              {t('offer.book_hint')}
            </p>
          </div>
        </div>
      )}
    </article>
  )
}
