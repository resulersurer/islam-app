import React, { useRef, useState } from 'react';
import { formatDay, maxDate, minDate, periodKey, validDay } from '../domain/calendar.js';
import { goalProgress, parseBackup, recurrences, settingsList } from '../domain/planner.js';
import { Icon, IconButton, IconTile, Modal, PageHeading, PanelHeading, ProgressBar } from './ui.jsx';

const starterGoals = [
  { title: 'Kur’an okuması', recurrence: 'daily', target: 5, unit: 'sayfa' },
  { title: 'Aile ve yakınlarla görüşme', recurrence: 'weekly', target: 1, unit: 'görüşme' },
  { title: 'Gönüllü çalışma', recurrence: 'monthly', target: 2, unit: 'saat' },
];

function GoalForm({ draft, onSave, onClose }) {
  const [error, setError] = useState('');
  const editing = Boolean(draft.id);
  return <Modal title={editing ? 'Hedefi düzenle' : 'Yeni hedef'} onClose={onClose}>
    <form className="goal-form" onSubmit={(event) => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      const title = String(form.get('title')).trim();
      const unit = String(form.get('unit')).trim();
      if (!title || !unit) { setError('Hedef adı ve birim boş bırakılamaz.'); return; }
      onSave({
        id: draft.id ?? crypto.randomUUID(), title, unit,
        recurrence: editing ? draft.recurrence : String(form.get('recurrence')),
        target: Number(form.get('target')), progress: draft.progress ?? {},
      });
    }}>
      <label>Hedef adı<input name="title" placeholder="Örn. Kur’an okuması" required maxLength={80} defaultValue={draft.title} /></label>
      <div className="form-grid">
        <label>Miktar<input name="target" type="number" required min={1} max={99999} defaultValue={draft.target ?? 1} /></label>
        <label>Birim<input name="unit" required maxLength={24} placeholder="Örn. sayfa" defaultValue={draft.unit} /></label>
      </div>
      <label>Tekrar<select name="recurrence" defaultValue={draft.recurrence ?? 'daily'} disabled={editing}>
        {Object.entries(recurrences).map(([key, value]) => <option key={key} value={key}>{value}</option>)}
      </select></label>
      <p className="form-hint">Haftalık hedefler pazartesi, aylık ve yıllık hedefler hicrî dönem başında yenilenir.</p>
      {error && <p role="alert" className="form-error">{error}</p>}
      <div className="modal-actions"><button type="button" className="button button-neutral" onClick={onClose}>Vazgeç</button>
        <button type="submit" className="button button-primary">Hedefi kaydet</button></div>
    </form>
  </Modal>;
}

export function Goals({ today, data, update }) {
  const [draft, setDraft] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [filter, setFilter] = useState('all');
  const [dateChoice, setDate] = useState(null);
  const date = dateChoice ?? today;
  const goals = data.goals.filter((goal) => filter === 'all' || goal.recurrence === filter);
  const saveGoal = (goal) => {
    update((previous) => {
      const existing = previous.goals.find((item) => item.id === goal.id);
      const goals = existing ? previous.goals.map((item) => item.id === goal.id ? { ...goal, progress: item.progress } : item)
        : [...previous.goals, goal];
      return { ...previous, goals };
    });
    setFilter('all');
    setDraft(null);
  };
  const changeCount = (id, delta) => update((previous) => ({
    ...previous,
    goals: previous.goals.map((goal) => {
      if (goal.id !== id) return goal;
      const key = periodKey(date, goal.recurrence);
      const count = Math.max(0, Math.min(99999, goalProgress(goal, date) + delta));
      const progress = { ...goal.progress };
      if (count) progress[key] = count;
      else delete progress[key];
      return { ...goal, progress };
    }),
  }));
  return <>
    <PageHeading title="Hedeflerim" description="Kendi niyetini ölçülebilir bir hedefe dönüştür ve her dönemin kaydını sakla.">
      <button type="button" className="button button-primary" onClick={() => setDraft({})}><Icon name="plus" size={18} /> Yeni hedef</button>
    </PageHeading>
    {data.goals.length > 0 && <div className="calendar-view-tools">
      <div className="segmented" aria-label="Hedef sıklığı">
        {[['all', 'Tümü'], ...Object.entries(recurrences)].map(([key, value]) =>
          <button type="button" aria-pressed={filter === key} key={key} onClick={() => setFilter(key)}>{value}</button>)}
      </div>
      <label className="date-label">Kayıt dönemi<input type="date" value={date} min={minDate} max={maxDate}
        onChange={(event) => { if (validDay(event.target.value)) setDate(event.target.value); }} /></label>
    </div>}

    {goals.length ? <div className="goal-grid">
      {goals.map((goal) => {
        const count = goalProgress(goal, date);
        const progress = Math.min(100, Math.round(count / goal.target * 100));
        return <article className="panel goal-card" key={goal.id}>
          <div className="goal-top"><IconTile name="target" tint="lilac" />
            <div className="toolbar"><IconButton icon="edit" label={goal.title + ' hedefini düzenle'} onClick={() => setDraft(goal)} />
              <IconButton icon="trash" label={goal.title + ' hedefini sil'} onClick={() => setPendingDelete(goal)} /></div></div>
          <h2>{goal.title}</h2><p>{recurrences[goal.recurrence]} hedef</p>
          <ProgressBar label={goal.title + ' ilerlemesi'} value={progress} />
          <div className="goal-count">
            <span><strong>{count}</strong> / {goal.target} {goal.unit}</span>
            <div className="toolbar"><IconButton icon="minus" label={goal.title + ' azalt'} disabled={!count} onClick={() => changeCount(goal.id, -1)} />
              <IconButton icon="plus" label={goal.title + ' artır'} disabled={count >= 99999} onClick={() => changeCount(goal.id, 1)} /></div>
          </div>
        </article>;
      })}
    </div> : <section className="panel blank-state">
      <IconTile name="target" tint="lilac" />
      <h2>{data.goals.length ? 'Bu sıklıkta hedef yok' : 'İlk hedefini belirle'}</h2>
      <p>{data.goals.length ? 'Başka bir sıklık seçebilir veya yeni bir hedef oluşturabilirsin.' : 'Bir hedef ekle ya da aşağıdaki örneklerden birini kendi düzenine uyarla.'}</p>
      {!data.goals.length && <div className="goal-suggestions">{starterGoals.map((goal) => <button type="button" key={goal.title}
        className="button button-neutral" onClick={() => setDraft(goal)}><Icon name="plus" size={16} />{goal.title}</button>)}</div>}
    </section>}

    {draft && <GoalForm draft={draft} onSave={saveGoal} onClose={() => setDraft(null)} />}
    {pendingDelete && <Modal title="Hedefi sil" onClose={() => setPendingDelete(null)}>
      <p className="modal-message">“{pendingDelete.title}” hedefi ve bu hedefin tüm dönem kayıtları silinecek.</p>
      <div className="modal-actions"><button type="button" className="button button-neutral" onClick={() => setPendingDelete(null)}>Vazgeç</button>
        <button type="button" className="button button-danger" onClick={() => {
          update((previous) => ({ ...previous, goals: previous.goals.filter((goal) => goal.id !== pendingDelete.id) }));
          setPendingDelete(null);
        }}>Hedefi sil</button></div>
    </Modal>}
  </>;
}

export function Settings({ data, today, update, member }) {
  const fileInput = useRef(null);
  const [backup, setBackup] = useState(null);
  const [status, setStatus] = useState('');
  function exportBackup() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'niyet-yedek-' + today + '.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus('Yedek dosyası indirildi.');
  }
  async function readBackup(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      setBackup(parseBackup(await file.text()));
      setStatus('');
    } catch (error) {
      setStatus(error instanceof SyntaxError ? 'Dosya geçerli bir JSON yedeği değil.' : error.message);
    }
  }
  return <>
    <PageHeading title="Ayarlar" description="Günlük planını kendine göre düzenle ve verilerinin yedeğini yönet." />
    <div className="dashboard-grid settings-grid">
      <section className="panel settings-panel">
        <PanelHeading title="Plan tercihleri" subtitle="Değişiklikler günlük planına hemen yansır." />
        <div className="settings-list">
          {settingsList.map((item) => <label className="setting-row" key={item.key}>
            <span><strong>{item.label}</strong><small>{item.text}</small></span>
            <input type="checkbox" role="switch" checked={data.settings[item.key]} onChange={(event) => {
              const checked = event.target.checked;
              update((previous) => ({ ...previous, settings: { ...previous.settings, [item.key]: checked } }));
            }} />
          </label>)}
        </div>
      </section>
      <section className="panel backup-panel">
        <PanelHeading title="Verilerin ve yedekler" subtitle={member ? 'Kayıtların hesabında saklanır.' : 'Kayıtların bu tarayıcıda saklanır.'}><IconTile name="shield" /></PanelHeading>
        <p>{member ? 'Hesap verilerinin bir kopyasını indirebilirsin.' : 'Tarayıcı verilerini temizlemeden veya başka bir cihaza geçmeden önce bir yedek indirebilirsin.'} Dosya notlarını, işaretlemelerini, hedeflerini ve ayarlarını içerir.</p>
        <button type="button" className="button button-primary" onClick={exportBackup}><Icon name="download" size={17} /> Yedek indir</button>
        <input ref={fileInput} type="file" accept=".json,application/json" hidden onChange={readBackup} />
        <button type="button" className="button button-neutral" onClick={() => fileInput.current.click()}><Icon name="upload" size={17} /> Yedek yükle</button>
        <p className="backup-status" role="status">{status}</p>
      </section>
    </div>
    {backup && <Modal title="Yedeği yükle" onClose={() => setBackup(null)}>
      <p className="modal-message">Dosyadaki kayıtlar mevcut planın, notların ve hedeflerin yerine geçecek.</p>
      <div className="modal-actions"><button type="button" className="button button-neutral" onClick={() => setBackup(null)}>Vazgeç</button>
        <button type="button" className="button button-primary" onClick={async () => {
          setBackup(null);
          const saved = await update(() => backup);
          setStatus(saved ? 'Yedek yüklendi.' : 'Yedek henüz kaydedilemedi.');
        }}>Yedeği yükle</button></div>
    </Modal>}
  </>;
}
