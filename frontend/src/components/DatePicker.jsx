import { useEffect, useRef, useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { monthMatrix, toYMD, todayYMD } from '../lib/dates'
import { formatDateShort } from '../lib/format'
import { useSettings } from '../lib/settings'

function MonthGrid({ year, month, departure, retDate, hovered, onPick, onHover, minDate, dnames }) {
  const weeks = monthMatrix(year, month)
  const rangeEnd = retDate || hovered

  return (
    <div className="w-64">
      <div className="mb-2 text-center text-sm font-semibold">
        {dnames.months[month]} {year}
      </div>
      <div className="grid grid-cols-7 gap-y-0.5 text-center">
        {dnames.weekdayHeaders.map((d, i) => (
          <span key={i} className="pb-1 text-xs font-medium text-slate-400">
            {d}
          </span>
        ))}
        {weeks.flat().map((date, i) => {
          if (!date) return <span key={i} />
          const ymd = toYMD(date)
          const disabled = ymd < minDate
          const isStart = ymd === departure
          const isEnd = ymd === retDate
          const inRange =
            departure && rangeEnd && ymd > departure && ymd < rangeEnd && rangeEnd > departure
          return (
            <button
              key={i}
              type="button"
              disabled={disabled}
              onClick={() => onPick(ymd)}
              onMouseEnter={() => onHover(ymd)}
              className={`mx-auto flex h-9 w-9 items-center justify-center rounded-full text-sm transition-colors ${
                disabled
                  ? 'cursor-default text-slate-300 dark:text-slate-700'
                  : isStart || isEnd
                    ? 'bg-blue-600 font-semibold text-white'
                    : inRange
                      ? 'bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-200'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {date.getDate()}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default function DatePicker({ tripType, departure, retDate, onChange }) {
  const { t, dnames } = useSettings()
  const [open, setOpen] = useState(false)
  const [hovered, setHovered] = useState(null)
  const today = todayYMD()
  const [viewDate, setViewDate] = useState(() => {
    const base = departure || today
    const [y, m] = base.split('-').map(Number)
    return { year: y, month: m - 1 }
  })
  const containerRef = useRef(null)

  useEffect(() => {
    function onClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  function shiftMonth(delta) {
    setViewDate(({ year, month }) => {
      const d = new Date(year, month + delta, 1)
      return { year: d.getFullYear(), month: d.getMonth() }
    })
  }

  function pick(ymd) {
    if (tripType === 'oneway') {
      onChange({ departure: ymd, retDate: null })
      setOpen(false)
      return
    }
    if (!departure || (departure && retDate) || ymd < departure) {
      onChange({ departure: ymd, retDate: null })
    } else {
      onChange({ departure, retDate: ymd })
      setOpen(false)
    }
  }

  const next = new Date(viewDate.year, viewDate.month + 1, 1)
  const label =
    tripType === 'oneway'
      ? departure
        ? formatDateShort(departure, dnames)
        : t('form.pick_date')
      : departure
        ? `${formatDateShort(departure, dnames)} — ${
            retDate ? formatDateShort(retDate, dnames) : t('form.return_word')
          }`
        : t('form.pick_dates')

  return (
    <div ref={containerRef} className="relative">
      <label className="mb-1 block text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
        {t('form.dates')}
      </label>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex h-12 w-full items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-left
                   text-sm font-medium transition outline-none focus:border-blue-500 focus:ring-2
                   focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900"
      >
        <CalendarDays className="h-4 w-4 shrink-0 text-slate-400" />
        <span className={departure ? '' : 'font-normal text-slate-400'}>{label}</span>
      </button>

      {open && (
        <div className="animate-pop-in absolute z-30 mt-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-700 dark:bg-slate-900">
          <div className="mb-2 flex items-center justify-between">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              className="rounded-full p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label={t('cal.prev')}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              className="rounded-full p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label={t('cal.next')}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <div className="flex gap-6" onMouseLeave={() => setHovered(null)}>
            <MonthGrid
              year={viewDate.year}
              month={viewDate.month}
              departure={departure}
              retDate={tripType === 'roundtrip' ? retDate : null}
              hovered={tripType === 'roundtrip' ? hovered : null}
              onPick={pick}
              onHover={setHovered}
              minDate={today}
              dnames={dnames}
            />
            <div className="hidden md:block">
              <MonthGrid
                year={next.getFullYear()}
                month={next.getMonth()}
                departure={departure}
                retDate={tripType === 'roundtrip' ? retDate : null}
                hovered={tripType === 'roundtrip' ? hovered : null}
                onPick={pick}
                onHover={setHovered}
                minDate={today}
                dnames={dnames}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
