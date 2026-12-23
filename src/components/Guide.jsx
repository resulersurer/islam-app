import React, { useState } from 'react';
import { hijriDay, hijriMonths } from '../domain/calendar.js';
import { guideSections, monthGuide, sources } from '../domain/guide.js';
import { Icon, IconTile, PageHeading, PanelHeading, SourceLink } from './ui.jsx';

export function Guide({ today }) {
  const [section, setSection] = useState(guideSections[0].id);
  const selected = guideSections.find((item) => item.id === section);
  const h = hijriDay(today);
  return <>
    <PageHeading title="Yıllık Rehber" description="Günlük ibadetlerden hicrî yılın özel dönemlerine uzanan, kaynaklı bir plan." />
    <div className="guide-intro panel">
      <IconTile name="repeat" tint="gold" />
      <div><h2>Her yıl yeniden başlayan döngü</h2>
        <p>Günlük ve haftalık alışkanlıklar kendi günlerinde, aylık ve yıllık hedefler ise hicrî döneme göre yenilenir. Yükümlülükler kişinin şartlarına ve bazı konularda mezhebine göre değişebilir.</p></div>
    </div>
    <div className="guide-nav segmented" aria-label="Rehber dönemi">
      {guideSections.map((item) => <button key={item.id} type="button" aria-pressed={item.id === section} onClick={() => setSection(item.id)}>
        <Icon name={item.icon} size={17} />{item.title}
      </button>)}
    </div>
    <section className="guide-topics" aria-label={selected.title + ' ibadetler'} key={section}>
      {selected.items.map(([title, kind, description, details, links], index) =>
        <details key={title} className="panel guide-detail" open={index === 0 ? true : undefined}>
          <summary><span><span className="guide-kind">{kind}</span><strong>{title}</strong><small>{description}</small></span><Icon name="down" size={18} /></summary>
          <div className="guide-detail-body">
            <ul>{details.map((detail) => <li key={detail}>{detail}</li>)}</ul>
            {links.length > 0 && <div className="guide-links">{links.map((id) => <SourceLink key={id} source={sources[id]} />)}</div>}
          </div>
        </details>)}
    </section>
    <section className="guide-months">
      <PanelHeading title="Hicrî yılın 12 ayı" subtitle="Her ayı kendi zamanında ele al." />
      <div className="month-guide-grid">
        {monthGuide.map(([title, description], index) => {
          const current = index + 1 === h.month;
          return <article key={title} className={'panel month-guide-card' + (current ? ' current' : '')}>
            <div className="month-guide-header"><span className="month-index">{String(index + 1).padStart(2, '0')}</span>
              {current && <span className="count-chip"><span /> Bu ay</span>}
            </div>
            <h3>{hijriMonths[index]}</h3><strong>{title}</strong><p>{description}</p>
          </article>;
        })}
      </div>
    </section>
  </>;
}
