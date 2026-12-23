import React, { useMemo, useState } from 'react';
import {
  addDays, addMonths, dayDistance, eventCategories, eventsBetween, eventsOn, formatDay, formatHijri,
  hijriDay, hijriMonths, maxDate, minDate, monthStart, sourceForDay, validDay, weekdayLabels, weekStart,
} from '../domain/calendar.js';
import { EventRow } from './Today.jsx';
import { Icon, IconButton, IconTile, PageHeading, PanelHeading, SourceLink } from './ui.jsx';

const categoryIcons = { night: 'moonStar', feast: 'sparkles', season: 'moon', special: 'calendar' };

function yearStart(day) {
  let h = hijriDay(day);
  while (h.month > 1) h = hijriDay(addDays(h.start, -1));
  return h.start;
}

function nextHijriMonth(start) {
  const h = hijriDay(addDays(start, 29));
  return h.start === start ? addDays(start, 30) : h.start;
}

function MonthGrid({ date, today, onSelect, mode }) {
  const h = hijriDay(date);
  const start = mode === 'miladi' ? monthStart(date) : h.start;
  const end = mode === 'miladi' ? addMonths(start, 1) : nextHijriMonth(start);
  const previous = mode === 'miladi' ? addMonths(start, -1) : addDays(start, -1);
  const gridStart = weekStart(start);
  const dayCount = Math.ceil(dayDistance(gridStart, end) / 7) * 7;
  return <section className="panel calendar-panel">
    <div className="calendar-toolbar">
      <div><h2>{mode === 'miladi' ? formatDay(start, 'month') : hijriMonths[h.month - 1] + ' ' + h.year}</h2>
        <p>{mode === 'miladi' ? formatHijri(date) : formatDay(start, 'short') + ' – ' + formatDay(addDays(end, -1), 'date')}</p></div>
      <div className="toolbar">
        <IconButton icon="left" label="Önceki ay" disabled={previous < minDate} onClick={() => onSelect(previous)} />
        <IconButton icon="right" label="Sonraki ay" disabled={end > maxDate} onClick={() => onSelect(end)} />
      </div>
    </div>
    <div className="calendar-weekdays">{weekdayLabels.map((label) => <span key={label}>{label}</span>)}</div>
    <div className="calendar-grid">
      {Array.from({ length: dayCount }, (_, index) => {
        const day = addDays(gridStart, index);
        const events = eventsOn(day);
        const inMonth = day >= start && day < end;
        const islamic = hijriDay(day);
        const dayNumber = Number(day.slice(-2));
        return <button key={day} className={'calendar-cell' + (inMonth ? '' : ' outside') + (day === date ? ' selected' : '')}
          type="button" disabled={!validDay(day)} aria-pressed={day === date} aria-current={day === today ? 'date' : undefined}
          aria-label={formatDay(day) + ' · ' + formatHijri(day) + events.map((event) => ' · ' + event.title).join('')}
          onClick={() => onSelect(day)}>
          <span className="calendar-cell-number">{mode === 'miladi' ? dayNumber : islamic.day}</span>
          <small>{mode === 'miladi' ? islamic.day === 1 ? hijriMonths[islamic.month - 1] : islamic.day
            : dayNumber === 1 ? formatDay(day, 'monthShort') : dayNumber}</small>
          <span className="event-dots">{events.map((event) => <span key={event.id} className={'dot dot-' + event.category} title={event.title} />)}</span>
        </button>;
      })}
    </div>
    <div className="calendar-legend">{Object.entries(eventCategories).map(([key, value]) =>
      <span key={key}><i className={'dot dot-' + key} />{value}</span>)}</div>
  </section>;
}

function DayDetails({ date }) {
  const events = eventsOn(date);
  const h = hijriDay(date);
  const source = sourceForDay(date);
  return <section className="panel day-details">
    <PanelHeading title={formatDay(date, 'short')} subtitle={formatHijri(date) + (!h.official ? ' · Yaklaşık' : '')}>
      <IconTile name="calendar" />
    </PanelHeading>
    <div className="calendar-details-list">
      {events.length ? events.map((event) => <article key={event.id} className="day-event">
        <div className="event-type"><Icon name={categoryIcons[event.category]} size={16} />{eventCategories[event.category]}</div>
        <h3>{event.title}</h3><p>{event.description}</p>
        {event.evening && <small>Bu tarihin akşamı başlar.</small>}
        {!event.official && <small>Tarih hicrî takvimden hesaplanmıştır.</small>}
      </article>) : <p className="muted">Bu tarih için özel bir gün kaydı yok.</p>}
    </div>
    <a href={'#/takip/' + date} className="button button-primary">Bu günün planını aç <Icon name="arrowRight" size={16} /></a>
    {h.official && source && <div className="calendar-source"><SourceLink source={['Diyanet · Türkiye takvimi', source]} /></div>}
  </section>;
}

function YearList({ date, today, onYear, onSelect }) {
  const [filter, setFilter] = useState('all');
  const start = yearStart(date);
  const end = yearStart(addDays(start, 356));
  const list = useMemo(() => eventsBetween(start, end, true), [start, end]);
  const filtered = list.filter((event) => filter === 'all' || event.category === filter);
  const selectedYear = hijriDay(date).year;
  return <section className="panel year-calendar">
    <div className="calendar-toolbar">
      <div><h2>Hicrî {selectedYear}</h2><p>{formatDay(start, 'date')} – {formatDay(addDays(end, -1), 'date')}</p></div>
      <div className="toolbar">
        <IconButton icon="left" label="Önceki hicrî yıl" disabled={addDays(start, -1) < minDate} onClick={() => onYear(addDays(start, -1))} />
        <IconButton icon="right" label="Sonraki hicrî yıl" disabled={end > maxDate} onClick={() => onYear(end)} />
      </div>
    </div>
    <div className="segmented event-filter" aria-label="Etkinlik türü">
      {[['all', 'Tümü'], ...Object.entries(eventCategories)].map(([key, label]) =>
        <button key={key} type="button" aria-pressed={key === filter} onClick={() => setFilter(key)}>{label}</button>)}
    </div>
    <div className="year-event-list">
      {filtered.map((event) => <EventRow key={event.date + event.id} event={event} today={today} onSelect={onSelect} />)}
    </div>
  </section>;
}

export function Calendar({ today, date, selectDate }) {
  const [view, setView] = useState('month');
  const [mode, setMode] = useState('miladi');
  function openDay(day) {
    selectDate(day);
    setView('month');
  }
  return <>
    <PageHeading title="Hicrî Takvim" description="Hicrî ayları, kandilleri, bayramları ve yaklaşan özel günleri keşfet.">
      <button type="button" className="button button-neutral" onClick={() => openDay(today)}><Icon name="calendar" size={17} /> Bugüne dön</button>
    </PageHeading>
    <div className="calendar-view-tools">
      <div className="segmented" aria-label="Takvim görünümü">
        <button type="button" aria-pressed={view === 'month'} onClick={() => setView('month')}>Ay görünümü</button>
        <button type="button" aria-pressed={view === 'year'} onClick={() => setView('year')}>Yılın özel günleri</button>
      </div>
      {view === 'month' && <div className="segmented" aria-label="Takvim türü">
        <button type="button" aria-pressed={mode === 'miladi'} onClick={() => setMode('miladi')}>Miladî</button>
        <button type="button" aria-pressed={mode === 'hicri'} onClick={() => setMode('hicri')}>Hicrî</button>
      </div>}
    </div>
    {view === 'month' ? <div className="dashboard-grid calendar-layout">
      <MonthGrid date={date} today={today} onSelect={selectDate} mode={mode} /><DayDetails date={date} />
    </div> : <YearList date={date} today={today} onYear={selectDate} onSelect={openDay} />}
    <p className="calendar-explain"><Icon name="info" size={16} /> Türkiye takvimi için 2025–2035 Diyanet listeleri esas alınır. Bu aralığın dışındaki hicrî tarihler yaklaşık hesaplanır ve yerel hilâl ilanlarına göre değişebilir.</p>
  </>;
}
