import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/manrope';
import './styles.css';
import { useCloudPlan, useSession } from './account.js';
import { MemberAccount, SignIn } from './components/Account.jsx';
import { Calendar } from './components/Calendar.jsx';
import { Guide } from './components/Guide.jsx';
import { Goals, Settings } from './components/Personal.jsx';
import { Dashboard, Tracker } from './components/Today.jsx';
import { Icon } from './components/ui.jsx';
import { addDays, formatDay, formatHijri, hijriDay, hijriMonths, localDay, validDay } from './domain/calendar.js';
import { emptyDay, emptyState, parseBackup, storageKey } from './domain/planner.js';

const pages = {
  '': { label: 'Genel Bakış', icon: 'home' },
  takip: { label: 'İbadet Takibi', icon: 'list' },
  takvim: { label: 'Hicrî Takvim', icon: 'calendar' },
  rehber: { label: 'Yıllık Rehber', icon: 'book' },
  hedefler: { label: 'Hedeflerim', icon: 'target' },
  hesap: { label: 'Hesabım', icon: 'shield' },
  ayarlar: { label: 'Ayarlar', icon: 'settings' },
};

function readRoute() {
  const [, path = '', date] = window.location.hash.split('/');
  return { path: Object.hasOwn(pages, path) ? path : '', date: validDay(date) ? date : null };
}

function readData() {
  try {
    const stored = localStorage.getItem(storageKey);
    return { data: stored ? parseBackup(stored) : emptyState, warning: '' };
  } catch {
    return { data: emptyState, warning: 'Tarayıcıdaki kayıtlar okunamadı. Bir yedeğin varsa Ayarlar’dan geri yükleyebilirsin.' };
  }
}

function usePlanData() {
  const [initial] = useState(readData);
  const [data, setData] = useState(initial.data);
  const [warning, setWarning] = useState(initial.warning);
  const latest = useRef(initial.data);
  const unsaved = useRef(false);

  useEffect(() => {
    function receive(event) {
      if ((event.key === storageKey || event.key === null) && !unsaved.current) {
        const next = readData();
        latest.current = next.data;
        setData(next.data);
        setWarning(next.warning);
      }
    }
    window.addEventListener('storage', receive);
    return () => window.removeEventListener('storage', receive);
  }, []);

  function update(change) {
    const stored = unsaved.current ? null : readData();
    const next = change(stored && !stored.warning ? stored.data : latest.current);
    latest.current = next;
    setData(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      unsaved.current = false;
      setWarning('');
      return true;
    } catch {
      unsaved.current = true;
      setWarning('Tarayıcıya kaydedilemedi. Bu oturumun verilerini Ayarlar’dan yedekleyebilirsin.');
      return false;
    }
  }
  return { data, update, warning };
}

function NavLink({ id, path, onClick }) {
  const page = pages[id];
  return <a href={'#/' + id} className={'nav-link' + (path === id ? ' active' : '')} onClick={onClick} aria-current={path === id ? 'page' : undefined}>
    <Icon name={page.icon} size={19} /><span>{page.label}</span>{path === id && <i />}
  </a>;
}

function Sidebar({ path, today, menuOpen, closeMenu, sidebarRef }) {
  const h = hijriDay(today);
  const tomorrow = hijriDay(addDays(today, 1));
  return <aside ref={sidebarRef} className={'sidebar' + (menuOpen ? ' menu-open' : '')} id="site-menu">
    <a className="brand" href="#/" onClick={closeMenu}><img src="/favicon.png" alt="" />
      <span><strong>Niyet</strong><small>İbadet günlüğü</small></span></a>
    <nav aria-label="Ana menü" className="main-nav">
      {Object.keys(pages).filter((id) => id !== 'ayarlar').map((id) => <NavLink id={id} path={path} key={id} onClick={closeMenu} />)}
    </nav>
    <div className="sidebar-bottom">
      <a href="#/takvim" className="hijri-sidebar-card" onClick={closeMenu}>
        <span className="sidebar-moon"><Icon name="moonStar" size={19} /></span>
        <span><small>HİCRÎ {h.year}</small><strong>{hijriMonths[h.month - 1]} ayı</strong></span>
        <Icon name="right" size={15} />
      </a>
      <span className="sidebar-note">{tomorrow.month !== h.month ? 'Yarın yeni hicrî ay başlıyor' : formatHijri(today, false)}</span>
      <div className="sidebar-settings"><NavLink id="ayarlar" path={path} onClick={closeMenu} /></div>
    </div>
  </aside>;
}

function App() {
  const guest = usePlanData();
  const session = useSession();
  const user = session.data?.user;
  if (user) return <MemberWorkspace key={user.id} user={user} guest={guest.data} refreshSession={session.refetch} />;
  return <Workspace {...guest} account={<SignIn refreshSession={session.refetch} sessionPending={session.isPending} />} />;
}

function MemberWorkspace({ user, guest, refreshSession }) {
  const cloud = useCloudPlan();
  return <Workspace data={cloud.snapshot?.plan} update={cloud.update} warning={cloud.warning}
    retry={cloud.retry} syncing={cloud.pending} member points={cloud.snapshot?.points.total}
    account={<MemberAccount user={user} cloud={cloud} guest={guest} refreshSession={refreshSession} />} />;
}

function Workspace({ data, update, warning, account, retry, syncing, points, member = false }) {
  const [route, setRoute] = useState(readRoute);
  const [today, setToday] = useState(localDay);
  const [menuOpen, setMenuOpen] = useState(false);
  const main = useRef(null);
  const sidebar = useRef(null);
  const menuButton = useRef(null);
  const previousPath = useRef(route.path);

  useEffect(() => {
    function syncRoute() { setRoute(readRoute()); setMenuOpen(false); }
    window.addEventListener('hashchange', syncRoute);
    return () => window.removeEventListener('hashchange', syncRoute);
  }, []);

  useEffect(() => {
    document.title = 'Niyet — ' + pages[route.path].label;
    if (previousPath.current !== route.path) {
      window.scrollTo(0, 0);
      main.current.focus({ preventScroll: true });
      previousPath.current = route.path;
    }
  }, [route.path]);

  useEffect(() => {
    const refresh = () => setToday(localDay());
    const interval = setInterval(refresh, 15_000);
    window.addEventListener('focus', refresh);
    return () => { clearInterval(interval); window.removeEventListener('focus', refresh); };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    sidebar.current.querySelector('a').focus();
    const desktop = window.matchMedia('(min-width: 861px)');
    const close = (event) => { if (event.key === 'Escape') closeMenu(); };
    const onResize = (event) => { if (event.matches) setMenuOpen(false); };
    window.addEventListener('keydown', close);
    desktop.addEventListener('change', onResize);
    return () => {
      window.removeEventListener('keydown', close);
      desktop.removeEventListener('change', onResize);
    };
  }, [menuOpen]);

  function closeMenu() {
    if (!menuOpen) return;
    setMenuOpen(false);
    requestAnimationFrame(() => {
      if (readRoute().path === route.path) menuButton.current?.focus();
    });
  }

  function updateDay(date, change) {
    return update((previous) => {
      const day = change(previous.days[date] ?? emptyDay);
      const days = { ...previous.days };
      if (day.note || Object.keys(day.checks).length) days[date] = day;
      else delete days[date];
      return { ...previous, days };
    });
  }
  const selectDate = (path, date) => { window.location.hash = '#/' + path + '/' + date; };
  const date = route.date ?? today;
  const waitsForPlan = !data && ['', 'takip', 'hedefler', 'ayarlar'].includes(route.path);
  const screens = {
    '': <Dashboard today={today} data={data} updateDay={updateDay} selectEvent={(day) => selectDate('takvim', day)} />,
    takip: <Tracker today={today} date={date} data={data} updateDay={updateDay} member={member} selectDate={(day) => selectDate('takip', day)} />,
    takvim: <Calendar today={today} date={date} selectDate={(day) => selectDate('takvim', day)} />,
    rehber: <Guide today={today} />,
    hedefler: <Goals today={today} data={data} update={update} />,
    ayarlar: <Settings today={today} data={data} update={update} member={member} />,
    hesap: account,
  };
  return <div className="app-shell">
    <Sidebar path={route.path} today={today} menuOpen={menuOpen} closeMenu={closeMenu} sidebarRef={sidebar} />
    {menuOpen && <button className="menu-scrim" type="button" aria-label="Menüyü kapat" onClick={closeMenu} />}
    <div className="app-body" inert={menuOpen}>
      <header className="topbar"><div className="topbar-inner">
        <div className="topbar-left">
          <button ref={menuButton} className="mobile-menu icon-button" type="button" aria-controls="site-menu" aria-expanded={menuOpen} aria-label="Menüyü aç"
            onClick={() => setMenuOpen(!menuOpen)}><Icon name="menu" size={21} /></button>
          <span className="topbar-page">{pages[route.path].label}</span>
        </div>
        <div className="toolbar">
        <a className="topbar-date" href="#/takvim" aria-label={'Bugünün takvimi, ' + formatDay(today)}>
          <Icon name="calendar" size={16} /><span className="desktop-date">{formatDay(today)}</span><span className="compact-date">{formatDay(today, 'short')}</span>
        </a>
        <a className="topbar-account" href="#/hesap"><Icon name={member ? 'sparkles' : 'shield'} size={15} />
          {member ? points === undefined ? 'Hesabım' : points + ' puan' : 'Giriş yap'}</a>
        </div>
      </div></header>
      <main ref={main} tabIndex={-1} className="content">
        {warning && <div className="notice storage-warning sync-notice" role="alert"><Icon name="info" /><span>{warning}</span>
          {retry && <button type="button" className="button button-neutral" onClick={retry}>Tekrar dene</button>}</div>}
        {syncing && !warning && <p className="account-message" role="status">Hesapla eşitleniyor…</p>}
        {waitsForPlan ? <p className="account-message" role="status">{warning ? 'Plan açılmadı.' : 'Planın yükleniyor…'}</p> : screens[route.path]}
      </main>
    </div>
  </div>;
}

createRoot(document.getElementById('root')).render(<App />);
