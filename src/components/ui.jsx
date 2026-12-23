import React, { useEffect, useRef } from 'react';
import {
  ArrowDown, ArrowDownToLine, ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, CalendarDays,
  Check, ChevronDown, ChevronLeft, ChevronRight, CircleCheck, CircleHelp, ClipboardList, Clock3,
  Flag, HandHeart, HeartHandshake, House, Info, Menu, Minus, Moon, MoonStar, NotebookPen,
  Pencil, Plus, Repeat2, Settings2, ShieldCheck, Sparkles, Sun, Sunrise, Sunset, Target, Trash2,
  Upload, X,
} from 'lucide-react';

const icons = {
  arrowDown: ArrowDown, download: ArrowDownToLine, arrowLeft: ArrowLeft, arrowRight: ArrowRight,
  external: ArrowUpRight, book: BookOpen, calendar: CalendarDays, check: Check, down: ChevronDown,
  left: ChevronLeft, right: ChevronRight, done: CircleCheck, help: CircleHelp, list: ClipboardList,
  clock: Clock3, flag: Flag, handHeart: HandHeart, heart: HeartHandshake, home: House, info: Info,
  menu: Menu, minus: Minus, moon: Moon, moonStar: MoonStar, note: NotebookPen, edit: Pencil,
  plus: Plus, repeat: Repeat2, settings: Settings2, shield: ShieldCheck, sparkles: Sparkles,
  sun: Sun, sunrise: Sunrise, sunset: Sunset, target: Target, trash: Trash2, upload: Upload, x: X,
};

export function Icon({ name, size = 19, ...props }) {
  const Component = icons[name];
  return <Component size={size} strokeWidth={1.7} aria-hidden="true" {...props} />;
}

export function IconTile({ name, tint = 'sage' }) {
  return <span className={'icon-tile tint-' + tint}><Icon name={name} /></span>;
}

export function PageHeading({ title, description, children }) {
  return <div className="page-heading">
    <div><h1>{title}</h1><p>{description}</p></div>
    {children}
  </div>;
}

export function PanelHeading({ title, subtitle, children }) {
  return <div className="panel-heading">
    <div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
    {children}
  </div>;
}

export function SourceLink({ source }) {
  return <a className="source-link" href={source[1]} target="_blank" rel="noreferrer">
    {source[0]} <Icon name="external" size={14} />
  </a>;
}

export function IconButton({ icon, label, ...props }) {
  return <button type="button" className="icon-button" aria-label={label} title={label} {...props}>
    <Icon name={icon} size={17} />
  </button>;
}

export function ProgressBar({ value, label = 'İlerleme' }) {
  return <div className="progress-bar" role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
    <span style={{ width: value + '%' }} />
  </div>;
}

export function Modal({ title, onClose, children }) {
  const dialog = useRef(null);
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);
  return <dialog ref={dialog} className="modal" onCancel={(event) => { event.preventDefault(); onClose(); }} aria-labelledby="modal-title">
    <div className="modal-heading"><h2 id="modal-title">{title}</h2><IconButton icon="x" label="Kapat" onClick={onClose} /></div>
    {children}
  </dialog>;
}
