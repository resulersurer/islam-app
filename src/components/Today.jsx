import React, { useState } from 'react';
import { addDays, dayDistance, formatDay, formatHijri, hijriDay, isFastingProhibited, maxDate, minDate, upcomingEvents, validDay, weekStart, weekdayLabels } from '../domain/calendar.js';
import { activeDay, completion, dailyPlan, emptyDay } from '../domain/planner.js';
import { sources } from '../domain/guide.js';
import { Icon, IconButton, IconTile, PageHeading, PanelHeading, ProgressBar, SourceLink } from './ui.jsx';

export function EventRow({ event, today, onSelect }) {
  const distance = dayDistance(today, event.date);
  const when = distance === 0 ? 'Bugün' : distance === 1 ? 'Yarın' : distance > 1 ? distance + ' gün sonra' : null;
  return <button className="event-row" type="button" onClick={() => onSelect(event.date)}>
    <span className={'event-date event-' + event.category}>
      <strong>{Number(event.date.slice(-2))}</strong>
      <small>{formatDay(event.date, 'monthShort').replace('.', '')}</small>
    </span>
    <span className="event-copy">
      <strong>{event.title}</strong>
      <small>{formatHijri(event.date, false)}{event.evening ? ' akşamı' : ''}{!event.official ? ' · Yaklaşık' : ''}</small>
    </span>
    {when && <span className="event-distance">{when}</span>}
    <Icon name="right" size={15} className="event-arrow" />
  </button>;
}

function StatCard({ icon, tint, title, value, suffix, below, href }) {
  return <a className="stat-card panel" href={href}>
    <div className="stat-top"><IconTile name={icon} tint={tint} /><Icon name="external" size={16} className="muted-icon" /></div>
    <div className="stat-title">{title}</div>
    <div className="stat-value">{value}{suffix && <small>{suffix}</small>}</div>
    <div className="stat-caption">{below}</div>
  </a>;
}

function Check({ label, status, onToggle }) {
  return <button type="button" className={'check-toggle ' + (status ?? '')}
    aria-label={label} aria-pressed={status === 'done'} onClick={onToggle} disabled={status === 'skipped'}>
    {status === 'done' && <Icon name="check" size={15} />}
    {status === 'skipped' && <Icon name="minus" size={14} />}
  </button>;
}

function TaskRow({ task, status, onCheck, detailed }) {
  return <div className="task-row">
    <IconTile name={task.icon} tint={task.tint} />
    <div className="task-copy"><strong>{task.title}</strong><small>{status === 'skipped' ? 'Takip dışında' : task.text}</small></div>
    {detailed && <button type="button" className="skip-button" aria-label={task.title + (status === 'skipped' ? ' yeniden takip et' : ' bu tarihte takip dışı bırak')}
      onClick={() => onCheck(task.id, status === 'skipped' ? null : 'skipped')}>{status === 'skipped' ? 'Geri al' : 'Atla'}</button>}
    <Check label={task.title} status={status} onToggle={() => onCheck(task.id, status === 'done' ? null : 'done')} />
  </div>;
}

function DailyList({ plan, record, date, updateDay, detailed = false }) {
  const [showPrayers, setShowPrayers] = useState(detailed);
  const { completed, total, prayerCounts } = completion(plan, record.checks);
  const h = hijriDay(date);
  const progress = total ? Math.round(completed / total * 100) : 0;
  const onCheck = (id, status) => updateDay(date, (previous) => {
    const checks = { ...previous.checks };
    if (status) checks[id] = status;
    else delete checks[id];
    return { ...previous, checks };
  });

  return <section className="panel daily-panel" id="gunun-plani">
    <PanelHeading title={detailed ? 'Günün planı' : 'Bugünün planı'} subtitle={detailed ? formatHijri(date) : 'İbadetlerin ve günlük alışkanlıkların'}>
      <span className="count-chip" role="status"><span />{completed} / {total} tamamlandı</span>
    </PanelHeading>
    <ProgressBar value={progress} label="Günlük plan ilerlemesi" />
    {detailed && isFastingProhibited(h) && <div className="notice"><Icon name="info" /> Bugün oruç tutulmayan bir bayram günü.</div>}
    <div className="task-list">
      <button className="task-row prayer-summary" type="button" aria-expanded={showPrayers} aria-controls="prayer-items"
        onClick={() => setShowPrayers(!showPrayers)}>
        <IconTile name="sunrise" />
        <span className="task-copy"><strong>Beş vakit namaz</strong><small>{prayerCounts.total ? prayerCounts.completed + ' / ' + prayerCounts.total + ' vakit kılındı' : 'Bugün takip dışında'}</small></span>
        <span className="expand-icon"><Icon name="down" size={16} /></span>
      </button>
      <div className="prayer-list" id="prayer-items" hidden={!showPrayers}>
        {plan.prayerList.map((prayer) => <TaskRow key={prayer.id} task={{ ...prayer, tint: 'sage' }}
          status={record.checks[prayer.id]} onCheck={onCheck} detailed={detailed} />)}
      </div>
      {plan.tasks.map((task) => <TaskRow key={task.id} task={task} status={record.checks[task.id]} onCheck={onCheck} detailed={detailed} />)}
    </div>
    {detailed && <div className="panel-foot"><SourceLink source={sources.times} /></div>}
  </section>;
}

export function Dashboard({ today, data, updateDay, selectEvent }) {
  const record = data.days[today] ?? emptyDay;
  const plan = dailyPlan(today, data.settings);
  const { completed, total } = completion(plan, record.checks);
  const currentWeek = weekStart(today);
  const weekCount = weekdayLabels.filter((_, i) => activeDay(data.days[addDays(currentWeek, i)])).length;
  const h = hijriDay(today);
  const upcoming = upcomingEvents(today);
  return <>
    <section className="hero" aria-labelledby="home-title">
      <div className="hero-copy">
        <span className="hero-date"><Icon name="moonStar" size={15} />{formatHijri(today)}{!h.official ? ' · Yaklaşık' : ''}</span>
        <h1 id="home-title">Her gün yeni<br />bir <em>niyet.</em></h1>
        <p>İbadetlerini takip et, hicrî yılı keşfet ve hayatına sürdürebileceğin bir düzen kat.</p>
        <a href="#/takip" className="button button-hero">Bugünün planına git <Icon name="arrowRight" size={17} /></a>
      </div>
    </section>

    <div className="stats-grid">
      <StatCard icon="done" title="Bugünkü plan" value={completed} suffix={' / ' + total} below="Tamamlanan adım" href="#/takip" />
      <StatCard icon="calendar" tint="gold" title="Bu hafta" value={weekCount} suffix=" / 7" below="İbadet veya alışkanlık kaydı olan gün" href="#/takip" />
      <StatCard icon="target" tint="lilac" title="Kişisel hedefler" value={data.goals.length} below={data.goals.length ? 'Takip edilen hedef' : 'Kendi hedefini belirle'} href="#/hedefler" />
    </div>

    <div className="dashboard-grid">
      <DailyList plan={plan} record={record} date={today} updateDay={updateDay} />
      <section className="panel upcoming-panel">
        <PanelHeading title="Yaklaşan günler" subtitle="Hicrî takvimden">
          <a href="#/takvim" className="text-link">Takvim <Icon name="arrowRight" size={15} /></a>
        </PanelHeading>
        <div className="upcoming-list">
          {upcoming.map((event) => <EventRow key={event.date + event.id} event={event} today={today} onSelect={selectEvent} />)}
        </div>
      </section>
    </div>

    <div className="dashboard-grid dashboard-bottom">
      <section className="panel guide-preview">
        <IconTile name="book" />
        <div><h2>Bir yılın rehberi</h2><p>Günlük, haftalık ve aylık alışkanlıkları, hicrî yılın 12 ayıyla birlikte keşfet.</p>
          <a href="#/rehber" className="text-link">Yıllık rehberi aç <Icon name="arrowRight" size={16} /></a>
        </div>
      </section>
      <blockquote className="verse">
        <Icon name="sparkles" size={18} />
        <p>“Demek ki zorlukla beraber bir kolaylık vardır.”</p>
        <cite><a href="https://kuran.diyanet.gov.tr/tefsir/sure/94/ayet/5?kaynak=1" target="_blank" rel="noreferrer">İnşirâh 94:5</a></cite>
      </blockquote>
    </div>
  </>;
}

export function Tracker({ today, date, data, updateDay, selectDate, member }) {
  const start = weekStart(date);
  const dateLabel = date === today ? 'Bugün' : formatDay(date, 'weekday');
  const record = data.days[date] ?? emptyDay;
  return <>
    <PageHeading title="İbadet Takibi" description="Günlük ibadetlerini işaretle, alışkanlıklarını ve notlarını aynı yerde tut.">
      <button type="button" className="button button-neutral" onClick={() => selectDate(today)}><Icon name="calendar" size={17} /> Bugüne dön</button>
    </PageHeading>

    <section className="panel week-panel">
      <div className="week-toolbar">
        <div><span className="overline">{dateLabel}</span><h2>{formatDay(date, 'date')}</h2></div>
        <div className="toolbar">
          <IconButton icon="left" label="Önceki hafta" disabled={!validDay(addDays(date, -7))} onClick={() => selectDate(addDays(date, -7))} />
          <input type="date" aria-label="Takip tarihi seç" value={date} min={minDate} max={maxDate} onChange={(event) => {
            if (validDay(event.target.value)) selectDate(event.target.value);
          }} />
          <IconButton icon="right" label="Sonraki hafta" disabled={!validDay(addDays(date, 7))} onClick={() => selectDate(addDays(date, 7))} />
        </div>
      </div>
      <div className="week-grid">
        {weekdayLabels.map((label, index) => {
          const day = addDays(start, index);
          return <button key={day} type="button" disabled={!validDay(day)} aria-pressed={day === date}
            aria-label={formatDay(day)} className={'week-day ' + (day === date ? 'selected' : '')}
            onClick={() => selectDate(day)}><small>{label}</small><strong>{Number(day.slice(-2))}</strong>
            <span className={activeDay(data.days[day]) ? 'week-dot active' : 'week-dot'} />
          </button>;
        })}
      </div>
    </section>
    <div className="dashboard-grid tracker-grid">
      <DailyList plan={dailyPlan(date, data.settings)} record={record} date={date} updateDay={updateDay} detailed />
      <div className="tracker-aside">
        <section className="panel journal-panel">
          <PanelHeading title="Günlük not" subtitle="Bu güne sonradan dönüp bakabilirsin."><IconTile name="note" tint="gold" /></PanelHeading>
          <textarea aria-label="Günlük not" maxLength={2000} value={record.note} placeholder="Bugün hatırlamak istediğin ne var?"
            onChange={(event) => {
              const note = event.target.value;
              updateDay(date, (previous) => ({ ...previous, note }));
            }} />
          <div className="journal-foot"><span><Icon name="shield" size={15} /> {member ? 'Hesabına kaydedilir' : 'Bu tarayıcıya kaydedilir'}</span><span>{record.note.length} / 2000</span></div>
        </section>
        <a className="panel small-nav-card" href="#/ayarlar"><IconTile name="settings" /><span><strong>Plan tercihleri</strong><small>İsteğe bağlı adımları düzenle</small></span><Icon name="arrowRight" size={17} /></a>
      </div>
    </div>
  </>;
}
