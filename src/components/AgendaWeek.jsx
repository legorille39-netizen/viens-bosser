import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Plus,
  Sparkles,
} from 'lucide-react'
import { useApp } from '../state/AppContext'
import {
  addDays,
  countdownLabel,
  dateKey,
  formatWeekRange,
  getWeekDays,
} from '../lib/utils'

const WEEKDAY_LETTERS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']

export default function AgendaWeek({ showHeader = true }) {
  const { subjects, activities, now } = useApp()
  const [weekOffset, setWeekOffset] = useState(0)
  const baseDate = useMemo(() => addDays(new Date(now), weekOffset * 7), [now, weekOffset])
  const days = useMemo(() => getWeekDays(baseDate), [baseDate])
  const [selectedKey, setSelectedKey] = useState(dateKey(new Date()))
  const today = dateKey(new Date(now))

  const events = useMemo(() => {
    return subjects
      .filter((subject) => subject.examDate)
      .map((subject) => ({
        dateKey: subject.examDate.slice(0, 10),
        subjectId: subject.id,
        title: `Examen — ${subject.name}`,
        color: subject.color || '#8b5cf6',
        icon: subject.icon,
      }))
  }, [subjects])

  const activityByDay = useMemo(() => {
    const map = {}
    for (const activity of activities) {
      if (!activity.dateKey) continue
      map[activity.dateKey] = (map[activity.dateKey] || 0) + 1
    }
    return map
  }, [activities])

  const moveWeek = (delta) => {
    const nextOffset = weekOffset + delta
    setWeekOffset(nextOffset)
    const nextDays = getWeekDays(addDays(new Date(now), nextOffset * 7))
    const containsToday = nextDays.some((day) => dateKey(day) === today)
    setSelectedKey(containsToday ? today : dateKey(nextDays[0]))
  }

  const goToday = () => {
    setWeekOffset(0)
    setSelectedKey(today)
  }

  const selectedEvents = events.filter((event) => event.dateKey === selectedKey)
  const selectedActivities = activityByDay[selectedKey] || 0
  const selectedDate = days.find((day) => dateKey(day) === selectedKey) || days[0]

  return (
    <section className="agenda-card">
      {showHeader && (
        <div className="agenda-head">
          <div>
            <p className="eyebrow"><CalendarDays size={14} /> Mon agenda</p>
            <h2>{formatWeekRange(days)}</h2>
          </div>
          <button type="button" className="btn btn-ghost btn-small" onClick={goToday}>Aujourd’hui</button>
        </div>
      )}

      <div className="agenda-week-nav">
        <button type="button" className="icon-btn" onClick={() => moveWeek(-1)} aria-label="Semaine précédente">
          <ChevronLeft size={19} />
        </button>
        <div className="agenda-days" role="list">
          {days.map((day, index) => {
            const key = dateKey(day)
            const isToday = key === today
            const isSelected = key === selectedKey
            const dayEvents = events.filter((event) => event.dateKey === key)
            const hasActivity = Boolean(activityByDay[key])
            return (
              <button
                key={key}
                type="button"
                role="listitem"
                className={`agenda-day${isToday ? ' is-today' : ''}${isSelected ? ' is-selected' : ''}`}
                onClick={() => setSelectedKey(key)}
                aria-label={`${day.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}${dayEvents.length ? `, ${dayEvents.length} examen` : ''}`}
              >
                <span className="agenda-weekday">{WEEKDAY_LETTERS[index]}</span>
                <span className="agenda-date">{day.getDate()}</span>
                <span className="agenda-dots">
                  {dayEvents.slice(0, 2).map((event, dotIndex) => (
                    <span key={dotIndex} className="agenda-dot" style={{ background: event.color }} />
                  ))}
                  {hasActivity && !dayEvents.length && <span className="agenda-dot agenda-dot-activity" />}
                </span>
              </button>
            )
          })}
        </div>
        <button type="button" className="icon-btn" onClick={() => moveWeek(1)} aria-label="Semaine suivante">
          <ChevronRight size={19} />
        </button>
      </div>

      <div className="agenda-selected">
        <div className="agenda-selected-date">
          <strong>
            {selectedDate.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
          </strong>
          <span>{selectedActivities ? `${selectedActivities} activité${selectedActivities > 1 ? 's' : ''}` : 'Journée libre'}</span>
        </div>
        {selectedEvents.length > 0 ? (
          <div className="agenda-events">
            {selectedEvents.map((event) => (
              <Link key={event.subjectId} to={`/matieres/${event.subjectId}/examen`} className="agenda-event">
                <span className="agenda-event-icon" style={{ background: event.color }}>
                  <GraduationCap size={15} />
                </span>
                <span>
                  <strong>{event.title}</strong>
                  <small>{countdownLabel(event.dateKey)}</small>
                </span>
                <ChevronRight size={16} />
              </Link>
            ))}
          </div>
        ) : (
          <div className="agenda-empty">
            <Sparkles size={18} />
            <span>Rien de prévu. Une petite révision ?</span>
            <Link to="/reviser/session" className="btn btn-soft btn-small">Réviser</Link>
          </div>
        )}
      </div>

      <div className="agenda-foot">
        <Link to="/reviser/examen" className="text-link">
          <GraduationCap size={15} /> Voir mes examens
        </Link>
        <Link to="/matieres" className="text-link">
          <Plus size={15} /> Ajouter une date
        </Link>
      </div>
    </section>
  )
}
