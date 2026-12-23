import { addDays, hijriDay, isFastingProhibited, periodKey, validDay, weekday } from './calendar.js';

export const settingsList = [
  { key: 'quran', label: 'Kur’an okuma', text: 'Günlük planına bir Kur’an okuma adımı ekler.', default: true },
  { key: 'dhikr', label: 'Dua ve zikir', text: 'Günlük planına dua ve zikir adımı ekler.', default: true },
  { key: 'kindness', label: 'Bir iyilik yap', text: 'Başkasına zaman veya destek ayırmayı hatırlatır.', default: true },
  { key: 'friday', label: 'Cuma namazı', text: 'Sana uygunsa cuma günleri öğle vakti için Cuma namazı gösterir.', default: false },
  { key: 'weeklyFast', label: 'Pazartesi ve perşembe orucu', text: 'Uygun pazartesi ve perşembe günlerinde nafile oruç ekler.', default: false },
  { key: 'whiteDays', label: 'Eyyâm-ı bîd orucu', text: 'Uygun hicrî ayların 13, 14 ve 15. günlerinde nafile oruç ekler.', default: false },
  { key: 'seasonalFast', label: 'Aşure ve arefe orucu', text: 'Muharrem’in 9–11. günlerinde ve hacda olmayanlar için Zilhicce arefesinde nafile oruç seçeneği sunar.', default: false },
  { key: 'tarawih', label: 'Teravih namazı', text: 'İlk oruçtan önceki akşam başlayıp Ramazan boyunca günlük plana eklenir.', default: false },
];
export const recurrences = {
  daily: 'Günlük', weekly: 'Haftalık', monthly: 'Aylık', yearly: 'Yıllık',
};
export const prayers = [
  { id: 'fajr', title: 'Sabah', icon: 'sunrise', text: '2 rekât farz' },
  { id: 'noon', title: 'Öğle', icon: 'sun', text: '4 rekât farz' },
  { id: 'asr', title: 'İkindi', icon: 'sun', text: '4 rekât farz' },
  { id: 'maghrib', title: 'Akşam', icon: 'sunset', text: '3 rekât farz' },
  { id: 'isha', title: 'Yatsı', icon: 'moon', text: '4 rekât farz' },
];
const habits = [
  { id: 'quran', title: 'Kur’an oku', text: 'Bir sayfa ya da birkaç ayet', icon: 'book', tint: 'sage' },
  { id: 'dhikr', title: 'Dua ve zikir', text: 'Dua, şükür veya istiğfar için zaman ayır', icon: 'sparkles', tint: 'gold' },
  { id: 'kindness', title: 'Bir iyilik yap', text: 'Bir küçük yardım ya da gönül alma', icon: 'heart', tint: 'rose' },
];
const specialTasks = {
  ramadanFast: { id: 'ramadanFast', title: 'Ramazan orucu', text: 'İmsak ve iftar arasında', icon: 'moon', tint: 'gold' },
  optionalFast: { id: 'optionalFast', title: 'Nafile oruç', icon: 'moon', tint: 'gold' },
  tarawih: { id: 'tarawih', title: 'Teravih namazı', text: 'Yatsı namazından sonra', icon: 'moon', tint: 'sage' },
};
export const settingsDefaults = Object.fromEntries(settingsList.map((item) => [item.key, item.default]));
export const emptyDay = { checks: {}, note: '' };
export const emptyState = { version: 1, settings: settingsDefaults, days: {}, goals: [] };
export const storageKey = 'niyet-plan-v1';

export function dailyPlan(date, settings) {
  const h = hijriDay(date);
  const dayOfWeek = weekday(date);
  const showFriday = dayOfWeek === 5 && settings.friday;
  const prayerList = showFriday ? prayers.map((prayer) => prayer.id === 'noon'
    ? { ...prayer, id: 'jumuah', title: 'Cuma', text: 'Cuma namazı' }
    : prayer) : prayers;
  const tasks = habits.filter((habit) => settings[habit.id]);
  if (h.month === 9) {
    tasks.unshift(specialTasks.ramadanFast);
  } else if (!isFastingProhibited(h)) {
    const reasons = [];
    if (settings.weeklyFast && [1, 4].includes(dayOfWeek)) reasons.push('Pazartesi / perşembe');
    if (settings.whiteDays && h.day >= 13 && h.day <= 15) reasons.push('Eyyâm-ı bîd');
    if (settings.seasonalFast && h.month === 1 && h.day >= 9 && h.day <= 11) reasons.push('Aşure ve çevresindeki günler');
    if (settings.seasonalFast && h.month === 12 && h.day === 9) reasons.push('Hacda olmayanlar için arefe');
    if (reasons.length) tasks.unshift({ ...specialTasks.optionalFast, text: reasons.join(' · ') });
  }
  if (settings.tarawih && hijriDay(addDays(date, 1)).month === 9) tasks.push(specialTasks.tarawih);
  return { prayerList, tasks };
}

export function completion({ prayerList, tasks }, checks) {
  const prayerCounts = countChecks(prayerList, checks);
  const taskCounts = countChecks(tasks, checks);
  return {
    completed: taskCounts.completed + Number(prayerCounts.total > 0 && prayerCounts.completed === prayerCounts.total),
    total: taskCounts.total + Number(prayerCounts.total > 0),
    prayerCounts,
  };
}

function countChecks(items, checks) {
  return {
    completed: items.filter(({ id }) => checks[id] === 'done').length,
    total: items.filter(({ id }) => checks[id] !== 'skipped').length,
  };
}

export function activeDay(day) {
  return Boolean(day && Object.values(day.checks).includes('done'));
}

export function goalProgress(goal, date) {
  return goal.progress[periodKey(date, goal.recurrence)] ?? 0;
}

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

const checkKeys = ['jumuah', ...[...prayers, ...habits, ...Object.values(specialTasks)].map((item) => item.id)];
const validStatus = (value) => value === 'done' || value === 'skipped';

export function parseBackup(input) {
  const data = JSON.parse(input);
  if (!isRecord(data) || data.version !== 1 || !isRecord(data.settings) ||
      !isRecord(data.days) || !Array.isArray(data.goals)) {
    throw new Error('Yedek dosyası Niyet’in bu sürümüyle uyumlu değil.');
  }
  const settings = Object.fromEntries(settingsList.map(({ key, default: initial }) => [
    key, typeof data.settings[key] === 'boolean' ? data.settings[key] : initial,
  ]));
  const days = Object.fromEntries(Object.entries(data.days).map(([date, day]) => {
    if (!validDay(date) || !isRecord(day) || !isRecord(day.checks) ||
        typeof day.note !== 'string' || day.note.length > 2000) {
      throw new Error('Yedekte geçersiz bir gün kaydı var.');
    }
    const checks = Object.fromEntries(Object.entries(day.checks).filter(([id, value]) =>
      checkKeys.includes(id) && validStatus(value),
    ));
    return [date, { checks, note: day.note }];
  }));
  const ids = new Set();
  const goals = data.goals.map((goal) => {
    if (!isRecord(goal) || typeof goal.id !== 'string' || !/^[a-zA-Z0-9-]{1,80}$/.test(goal.id) || ids.has(goal.id) ||
        typeof goal.title !== 'string' || !goal.title.trim() || goal.title.length > 80 ||
        typeof goal.unit !== 'string' || !goal.unit.trim() || goal.unit.length > 24 ||
        !Object.hasOwn(recurrences, goal.recurrence) || !Number.isInteger(goal.target) ||
        goal.target < 1 || goal.target > 99999 || !isRecord(goal.progress)) {
      throw new Error('Yedekte geçersiz bir hedef var.');
    }
    ids.add(goal.id);
    const progress = Object.fromEntries(Object.entries(goal.progress).filter(([key, value]) =>
      /^(?:\d{4}|\d{4}-\d{2}|\d{4}-\d{2}-\d{2})$/.test(key) &&
      Number.isInteger(value) && value >= 0 && value <= 99999,
    ));
    return { id: goal.id, title: goal.title, unit: goal.unit, recurrence: goal.recurrence, target: goal.target, progress };
  });
  return { version: 1, settings, days, goals };
}
