import React, { useState } from 'react';
import { authClient } from '../account.js';
import { formatDay } from '../domain/calendar.js';
import { pointsPerLevel } from '../domain/points.js';
import { Icon, IconTile, PageHeading, PanelHeading, ProgressBar } from './ui.jsx';

export function SignIn({ refreshSession, sessionPending }) {
  const [signUp, setSignUp] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const email = fields.get('email').trim();
    const password = fields.get('password');
    setPending(true);
    setMessage('');
    setSuccess(false);
    try {
      const result = signUp
        ? await authClient.signUp.email({ email, password, name: fields.get('name').trim() })
        : await authClient.signIn.email({ email, password });
      if (result.error) {
        setMessage(signUp ? 'Üyelik oluşturulamadı. Bilgilerini kontrol et veya giriş yapmayı dene.'
          : 'Giriş yapılamadı. E-posta adresini ve parolanı kontrol et.');
        return;
      }
      await refreshSession?.();
      if (signUp) {
        setSuccess(true);
        setMessage('Üyelik oluşturuldu. Oturum açılmadıysa e-postanı kontrol et veya giriş yap.');
      }
    } catch {
      setMessage('Hesap servisine ulaşılamadı. Tekrar dene.');
    } finally {
      setPending(false);
    }
  }

  return <>
    <PageHeading title="Hesabım" description="İbadet planını, kişisel hedeflerini ve puanlarını cihazların arasında takip et." />
    <section className="panel account-form-card">
      <PanelHeading title={signUp ? 'Üye ol' : 'Giriş yap'}><IconTile name="shield" /></PanelHeading>
      {sessionPending ? <p className="account-message" role="status">Oturum kontrol ediliyor…</p>
        : !authClient ? <p className="account-message">Üyelik servisi bu ortamda yapılandırılmamış.</p>
        : <form className="goal-form" onSubmit={submit}>
          {signUp && <label>Görünen ad<input name="name" autoComplete="name" required maxLength={80} /></label>}
          <label>E-posta<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
          <label>Parola<input key={signUp ? 'new' : 'existing'} name="password" type="password"
            autoComplete={signUp ? 'new-password' : 'current-password'} minLength={signUp ? 8 : undefined} maxLength={128} required /></label>
          {signUp && <p className="form-hint">Hesabına kaydettiğin notlar, işaretlemeler, hedefler ve puanlar yalnızca kendi oturumunda görünür.</p>}
          {message && <p className={success ? 'form-hint' : 'form-error'} role={success ? 'status' : 'alert'}>{message}</p>}
          <button className="button button-primary" type="submit" disabled={pending}>{pending ? 'Bekle…' : signUp ? 'Üye ol' : 'Giriş yap'}</button>
          <button className="button button-neutral" type="button" disabled={pending} onClick={() => { setSignUp(!signUp); setMessage(''); }}>
            {signUp ? 'Zaten hesabım var' : 'Yeni hesap oluştur'}
          </button>
        </form>}
    </section>
  </>;
}

export function MemberAccount({ user, cloud, guest, refreshSession }) {
  const [action, setAction] = useState('');
  const [busy, setBusy] = useState(false);
  const stats = cloud.snapshot?.points;
  const hasGuestRecords = Object.keys(guest.days).length > 0 || guest.goals.length > 0;

  async function importGuest() {
    setBusy(true);
    const saved = await cloud.update((current) => ({
      ...current, days: { ...guest.days, ...current.days },
      goals: [...current.goals, ...guest.goals.filter(({ id }) => !current.goals.some((goal) => goal.id === id))],
    }));
    setAction(saved ? 'Bu tarayıcıdaki kayıtlar hesabına eklendi.' : 'Kayıtlar henüz eşitlenemedi.');
    setBusy(false);
  }

  async function signOut() {
    setBusy(true);
    try {
      const result = await authClient.signOut();
      if (result.error) throw result.error;
      await refreshSession?.();
      setBusy(false);
    } catch {
      setAction('Çıkış yapılamadı. Tekrar dene.');
      setBusy(false);
    }
  }

  return <>
    <PageHeading title="Hesabım" description={user.name || user.email}>
      <button className="button button-neutral" type="button" onClick={signOut} disabled={cloud.pending || busy}>Çıkış yap</button>
    </PageHeading>
    {stats && <>
      <div className="stats-grid member-stats">
        {[[stats.total, 'Toplam puan', 'sparkles'], [stats.level, 'Seviye', 'flag'], [stats.streak, 'Günlük seri', 'calendar']].map(([value, title, icon]) =>
          <section key={title} className="panel stat-card"><IconTile name={icon} tint="gold" /><div className="stat-title">{title}</div><div className="stat-value">{value}</div></section>)}
      </div>
      <div className="dashboard-grid">
        <section className="panel daily-panel">
          <PanelHeading title="Puan geçmişi" subtitle="Son 30 kayıt günü" />
          {stats.history.length ? stats.history.map((day) => <div className="task-row" key={day.date}>
            <IconTile name="calendar" /><div className="task-copy"><strong>{formatDay(day.date, 'date')}</strong>
              <small>{day.prayers} namaz kaydı · {day.activities} alışkanlık kaydı</small></div><span className="count-chip">+{day.points} puan</span>
          </div>) : <p className="account-message">Günlük planına işlediğin kayıtlar burada görünecek.</p>}
        </section>
        <section className="panel daily-panel">
          <PanelHeading title="Bir sonraki seviye" subtitle={pointsPerLevel - stats.total % pointsPerLevel + ' puan kaldı'} />
          <ProgressBar value={stats.total % pointsPerLevel} label="Bir sonraki seviyeye ilerleme" />
          <p className="account-message">Her namaz kaydı 2, her alışkanlık kaydı 3 puan getirir. Aynı adım aynı gün bir kez sayılır. Gelecek tarihli kayıtlar puana eklenmez.</p>
          <a className="text-link" href="#/takip">İbadet takibini aç <Icon name="arrowRight" size={15} /></a>
        </section>
      </div>
    </>}
    {hasGuestRecords && stats && <section className="panel daily-panel account-import">
      <PanelHeading title="Misafir kayıtlarını hesabına ekle" subtitle="Hesabında aynı tarih varsa hesaptaki kayıt korunur." />
      <button className="button button-neutral" type="button" onClick={importGuest} disabled={busy || cloud.pending}>Bu tarayıcıdan aktar</button>
    </section>}
    {action && <p className="account-message" role="status">{action}</p>}
  </>;
}
